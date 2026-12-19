import { getPool, parseJsonArray } from "../utils/db.js";

/**
 * Fetch application IDs grouped by `job_id` so job DTOs keep `applications: string[]`.
 * @param {number[]} jobIds
 * @returns {Promise<Map<number, string[]>>}
 */
async function getApplicationIdsByJobIds(jobIds) {
  const map = new Map();
  if (!jobIds || jobIds.length === 0) return map;

  const placeholders = jobIds.map(() => "?").join(", ");
  const [rows] = await getPool().execute(
    `SELECT id, job_id FROM applications WHERE job_id IN (${placeholders})`,
    jobIds
  );

  for (const row of rows) {
    const list = map.get(row.job_id) || [];
    list.push(String(row.id));
    map.set(row.job_id, list);
  }
  return map;
}

/**
 * Map a MySQL `jobs` row into the API job object.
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
    const [result] = await getPool().execute(
      `INSERT INTO jobs (
        title, description, requirements, experience_level, salary,
        location, job_type, position, company_id, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

    const [rows] = await getPool().execute("SELECT * FROM jobs WHERE id = ? LIMIT 1", [
      result.insertId,
    ]);
    return formatJob(rows[0], []);
  },

  async findOneByTitleAndCompany(title, companyId) {
    const [rows] = await getPool().execute(
      "SELECT * FROM jobs WHERE title = ? AND company_id = ? LIMIT 1",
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
      const like = `%${keyword}%`;
      whereClause =
        "WHERE (LOWER(j.title) LIKE LOWER(?) OR LOWER(j.description) LIKE LOWER(?) OR LOWER(j.location) LIKE LOWER(?))";
      params.push(like, like, like);
    }

    const [rows] = await getPool().execute(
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
    const [rows] = await getPool().execute(
      `SELECT j.*,
              c.name AS company_name,
              c.description AS company_description,
              c.location AS company_location,
              c.logo AS company_logo,
              c.website AS company_website
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.id = ?
       LIMIT 1`,
      [id]
    );

    if (!rows[0]) return null;
    const appMap = await getApplicationIdsByJobIds([rows[0].id]);
    return formatJob(rows[0], appMap.get(rows[0].id) || []);
  },

  async findByCreator(userId) {
    const [rows] = await getPool().execute(
      `SELECT j.*,
              c.name AS company_name,
              c.location AS company_location
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.created_by = ?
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
      "title = ?",
      "description = ?",
      "requirements = ?",
      "salary = ?",
      "location = ?",
      "job_type = ?",
      "experience_level = ?",
      "position = ?",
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

    if (companyId !== undefined) {
      fields.push("company_id = ?");
      params.push(companyId);
    }

    params.push(id, userId);

    const [result] = await getPool().execute(
      `UPDATE jobs SET ${fields.join(", ")} WHERE id = ? AND created_by = ?`,
      params
    );

    if (result.affectedRows === 0) return null;
    return this.findById(id);
  },

  async deleteByIdAndCreator(id, userId) {
    const [result] = await getPool().execute(
      "DELETE FROM jobs WHERE id = ? AND created_by = ?",
      [id, userId]
    );
    return result.affectedRows > 0;
  },

  async count() {
    const [rows] = await getPool().execute("SELECT COUNT(*) AS total FROM jobs");
    return Number(rows[0].total);
  },

  async findAllForAdmin() {
    const [rows] = await getPool().execute(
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
    const [result] = await getPool().execute("DELETE FROM jobs WHERE id = ?", [id]);
    return result.affectedRows > 0;
  },
};
