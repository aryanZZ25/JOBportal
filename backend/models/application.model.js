import { getPool, parseJsonArray } from "../utils/db.js";
import { formatUser } from "./user.model.js";

/**
 * Map a basic PostgreSQL `applications` row into the API object.
 * @param {object} row
 */
export function formatApplication(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    job: String(row.job_id),
    applicant: String(row.applicant_id),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const Application = {
  async findByJobAndApplicant(jobId, applicantId) {
    const { rows } = await getPool().query(
      "SELECT * FROM applications WHERE job_id = $1 AND applicant_id = $2 LIMIT 1",
      [jobId, applicantId]
    );
    return formatApplication(rows[0]);
  },

  async create({ jobId, applicantId, status = "Pending" }) {
    const { rows } = await getPool().query(
      `INSERT INTO applications (job_id, applicant_id, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [jobId, applicantId, status]
    );
    return formatApplication(rows[0]);
  },

  async findAppliedByUser(applicantId) {
    const { rows } = await getPool().query(
      `SELECT a.id AS app_id,
              a.status AS app_status,
              a.created_at AS app_created_at,
              a.updated_at AS app_updated_at,
              j.id AS job_id,
              j.title AS job_title,
              j.description AS job_description,
              j.requirements AS job_requirements,
              j.experience_level AS job_experience_level,
              j.salary AS job_salary,
              j.location AS job_location,
              j.job_type AS job_job_type,
              j.position AS job_position,
              j.created_by AS job_created_by,
              j.created_at AS job_created_at,
              j.updated_at AS job_updated_at,
              c.id AS company_id,
              c.name AS company_name,
              c.location AS company_location,
              c.logo AS company_logo
       FROM applications a
       INNER JOIN jobs j ON a.job_id = j.id
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE a.applicant_id = $1
       ORDER BY a.created_at DESC`,
      [applicantId]
    );

    return rows.map((row) => ({
      _id: String(row.app_id),
      applicant: String(applicantId),
      status: row.app_status,
      createdAt: row.app_created_at,
      updatedAt: row.app_updated_at,
      job: {
        _id: String(row.job_id),
        title: row.job_title,
        description: row.job_description,
        requirements: parseJsonArray(row.job_requirements),
        experienceLevel: Number(row.job_experience_level),
        salary: Number(row.job_salary),
        location: row.job_location,
        jobType: row.job_job_type,
        position: row.job_position,
        created_by: String(row.job_created_by),
        createdAt: row.job_created_at,
        updatedAt: row.job_updated_at,
        company: row.company_id
          ? {
              _id: String(row.company_id),
              name: row.company_name,
              location: row.company_location,
              logo: row.company_logo ?? "",
            }
          : null,
      },
    }));
  },

  async deleteByIdAndApplicant(id, applicantId) {
    const { rowCount } = await getPool().query(
      "DELETE FROM applications WHERE id = $1 AND applicant_id = $2",
      [id, applicantId]
    );
    return rowCount > 0;
  },

  async findJobWithApplicants(jobId, recruiterId) {
    const { rows: jobRows } = await getPool().query(
      "SELECT * FROM jobs WHERE id = $1 AND created_by = $2 LIMIT 1",
      [jobId, recruiterId]
    );
    const jobRow = jobRows[0];
    if (!jobRow) return null;

    const { rows: appRows } = await getPool().query(
      `SELECT a.id AS app_id,
              a.job_id AS app_job_id,
              a.status AS app_status,
              a.created_at AS app_created_at,
              a.updated_at AS app_updated_at,
              u.*
       FROM applications a
       INNER JOIN users u ON a.applicant_id = u.id
       WHERE a.job_id = $1
       ORDER BY a.created_at DESC`,
      [jobId]
    );

    const applications = appRows.map((row) => ({
      _id: String(row.app_id),
      job: String(row.app_job_id),
      status: row.app_status,
      createdAt: row.app_created_at,
      updatedAt: row.app_updated_at,
      applicant: formatUser(row),
    }));

    return {
      _id: String(jobRow.id),
      title: jobRow.title,
      description: jobRow.description,
      requirements: parseJsonArray(jobRow.requirements),
      experienceLevel: Number(jobRow.experience_level),
      salary: Number(jobRow.salary),
      location: jobRow.location,
      jobType: jobRow.job_type,
      position: jobRow.position,
      company: String(jobRow.company_id),
      created_by: String(jobRow.created_by),
      createdAt: jobRow.created_at,
      updatedAt: jobRow.updated_at,
      applications,
    };
  },

  async findByIdWithJobOwner(id) {
    const { rows } = await getPool().query(
      `SELECT a.*, j.created_by AS job_created_by
       FROM applications a
       LEFT JOIN jobs j ON a.job_id = j.id
       WHERE a.id = $1
       LIMIT 1`,
      [id]
    );
    const row = rows[0];
    if (!row) return null;

    return {
      _id: String(row.id),
      applicant: String(row.applicant_id),
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      job: row.job_created_by
        ? {
            _id: String(row.job_id),
            created_by: String(row.job_created_by),
          }
        : null,
    };
  },

  async updateStatus(id, status) {
    const { rows } = await getPool().query(
      `UPDATE applications
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );
    return formatApplication(rows[0]);
  },

  async count() {
    const { rows } = await getPool().query(
      "SELECT COUNT(*) AS total FROM applications"
    );
    return Number(rows[0].total);
  },
};
