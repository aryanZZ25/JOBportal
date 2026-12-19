import { getPool, parseJsonArray } from "../utils/db.js";

/**
 * Fetch application IDs grouped by `job_id` so job DTOs keep `applications: string[]`.
 * @param {number[]} jobIds
 * @returns {Promise<Map<number, string[]>>}
 */
async function getApplicationIdsByJobIds(jobIds) {
  const map = new Map();
  if (!jobIds || jobIds.length === 0) return map;

  const { rows } = await getPool().query(
    "SELECT id, job_id FROM applications WHERE job_id = ANY($1::int[])",
    [jobIds]
  );

  for (const row of rows) {
    const list = map.get(row.job_id) || [];
    list.push(String(row.id));
    map.set(row.job_id, list);
  }
  return map;
}

/**
 * Map a PostgreSQL `jobs` row into the API job object.
 * @param {object} row
 * @param {string[]} [applicationIds]
 */
export function formatJob(row, applicationIds = []) {
  if (!row) return null;

  const company =
    row.company_name !== undefined
      ? {
          _id: String(row.company_id),
          name: row.company_name,
          location: row.company_location,
          ...(row.company_description !== undefined
            ? { description: row.company_description ?? "" }
            : {}),
          ...(row.company_logo !== undefined ? { logo: row.company_logo ?? "" } : {}),
          ...(row.company_website !== undefined
            ? { website: row.company_website ?? "" }
            : {}),
        }
      : String(row.company_id);

  const createdBy =
    row.creator_fullname !== undefined
      ? {
          _id: String(row.created_by),
          fullname: row.creator_fullname,
          email: row.creator_email,
        }
      : String(row.created_by);

  return {
    _id: String(row.id),
    title: row.title,
    description: row.description,
    requirements: parseJsonArray(row.requirements),
    experienceLevel: Number(row.experience_level),
    salary: Number(row.salary),
    location: row.location,
    jobType: row.job_type,
    position: row.position,
    company,
    created_by: createdBy,
    applications: applicationIds,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const Job = {
  async create({
    title,
    description,
    requirements,
    experienceLevel,
    salary,
    location,
    jobType,
    position,
    companyId,
    createdBy,
  }) {
    const { rows } = await getPool().query(
      `INSERT INTO jobs (
        title, description, requirements, experience_level, salary,
        location, job_type, position, company_id, created_by
      ) VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        title,
        description,
        JSON.stringify(requirements),
        experienceLevel,
        salary,
        location,
        jobType,
        position,
        companyId,
        createdBy,
      ]
    );

    return formatJob(rows[0], []);
  },

  async findOneByTitleAndCompany(title, companyId) {
    const { rows } = await getPool().query(
      "SELECT * FROM jobs WHERE title = $1 AND company_id = $2 LIMIT 1",
      [title, companyId]
    );
    if (!rows[0]) return null;
    const appMap = await getApplicationIdsByJobIds([rows[0].id]);
    return formatJob(rows[0], appMap.get(rows[0].id) || []);
  },

  async findAll({ keyword = "" } = {}) {
    const params = [];
    let whereClause = "";

    if (keyword) {
      whereClause =
        "WHERE (j.title ILIKE $1 OR j.description ILIKE $1 OR j.location ILIKE $1)";
      params.push(`%${keyword}%`);
    }

    const { rows } = await getPool().query(
      `SELECT j.*,
              c.name AS company_name,
              c.location AS company_location,
              c.logo AS company_logo,
              c.website AS company_website
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       ${whereClause}
       ORDER BY j.created_at DESC`,
      params
    );

    const appMap = await getApplicationIdsByJobIds(rows.map((r) => r.id));
    return rows.map((row) => formatJob(row, appMap.get(row.id) || []));
  },

  async findById(id) {
    const { rows } = await getPool().query(
      `SELECT j.*,
              c.name AS company_name,
              c.description AS company_description,
              c.location AS company_location,
              c.logo AS company_logo,
              c.website AS company_website
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.id = $1
       LIMIT 1`,
      [id]
    );

    if (!rows[0]) return null;
    const appMap = await getApplicationIdsByJobIds([rows[0].id]);
    return formatJob(rows[0], appMap.get(rows[0].id) || []);
  },

  async findByCreator(userId) {
    const { rows } = await getPool().query(
      `SELECT j.*,
              c.name AS company_name,
              c.location AS company_location
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.created_by = $1
       ORDER BY j.created_at DESC`,
      [userId]
    );

    const appMap = await getApplicationIdsByJobIds(rows.map((r) => r.id));
    return rows.map((row) => formatJob(row, appMap.get(row.id) || []));
  },

  async updateByIdAndCreator(
    id,
    userId,
    {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experienceLevel,
      position,
      companyId,
    }
  ) {
    const fields = [
      "title = $1",
      "description = $2",
      "requirements = $3::jsonb",
      "salary = $4",
      "location = $5",
      "job_type = $6",
      "experience_level = $7",
      "position = $8",
      "updated_at = NOW()",
    ];
    const params = [
      title,
      description,
      JSON.stringify(requirements),
      salary,
      location,
      jobType,
      experienceLevel,
      position,
    ];

    let paramIndex = 9;
    if (companyId !== undefined) {
      fields.push(`company_id = $${paramIndex++}`);
      params.push(companyId);
    }

    const idIndex = paramIndex++;
    const userIndex = paramIndex++;
    params.push(id, userId);

    const { rowCount } = await getPool().query(
      `UPDATE jobs SET ${fields.join(", ")} WHERE id = $${idIndex} AND created_by = $${userIndex}`,
      params
    );

    if (rowCount === 0) return null;
    return this.findById(id);
  },

  async deleteByIdAndCreator(id, userId) {
    const { rowCount } = await getPool().query(
      "DELETE FROM jobs WHERE id = $1 AND created_by = $2",
      [id, userId]
    );
    return rowCount > 0;
  },

  async count() {
    const { rows } = await getPool().query("SELECT COUNT(*) AS total FROM jobs");
    return Number(rows[0].total);
  },

  async findAllForAdmin() {
    const { rows } = await getPool().query(
      `SELECT j.*,
              c.name AS company_name,
              c.location AS company_location,
              u.fullname AS creator_fullname,
              u.email AS creator_email
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       LEFT JOIN users u ON j.created_by = u.id
       ORDER BY j.created_at DESC`
    );

    const appMap = await getApplicationIdsByJobIds(rows.map((r) => r.id));
    return rows.map((row) => formatJob(row, appMap.get(row.id) || []));
  },

  async deleteById(id) {
    const { rowCount } = await getPool().query("DELETE FROM jobs WHERE id = $1", [
      id,
    ]);
    return rowCount > 0;
  },
};
