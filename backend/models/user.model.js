import { getPool, parseJsonArray } from "../utils/db.js";

/**
 * Map a PostgreSQL `users` row into the API user object expected by controllers and UI.
 * @param {object} row
 * @param {{ includePassword?: boolean }} [options]
 */
export function formatUser(row, { includePassword = false } = {}) {
  if (!row) return null;
  const formatted = {
    _id: String(row.id),
    fullname: row.fullname,
    email: row.email,
    phoneNumber: row.phone_number,
    role: row.role,
    profile: {
      bio: row.bio ?? "",
      skills: parseJsonArray(row.skills),
      resume: row.resume ?? "",
      resumeOriginalName: row.resume_original_name ?? "",
      company: row.company_id ? String(row.company_id) : null,
      profilePhoto: row.profile_photo ?? "",
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (includePassword) {
    formatted.password = row.password;
  }

  return formatted;
}

export const User = {
  async findByEmail(email, { includePassword = false } = {}) {
    const { rows } = await getPool().query(
      "SELECT * FROM users WHERE email = $1 LIMIT 1",
      [email.toLowerCase().trim()]
    );
    return formatUser(rows[0], { includePassword });
  },

  async findById(id, { includePassword = false } = {}) {
    const { rows } = await getPool().query(
      "SELECT * FROM users WHERE id = $1 LIMIT 1",
      [id]
    );
    return formatUser(rows[0], { includePassword });
  },

  async findOneByRole(role) {
    const { rows } = await getPool().query(
      "SELECT * FROM users WHERE role = $1 LIMIT 1",
      [role]
    );
    return formatUser(rows[0]);
  },

  async create({ fullname, email, phoneNumber, password, role, profile = {} }) {
    const skillsJson = JSON.stringify(
      Array.isArray(profile.skills) ? profile.skills : []
    );
    const { rows } = await getPool().query(
      `INSERT INTO users (
        fullname, email, phone_number, password, role,
        bio, skills, resume, resume_original_name, company_id, profile_photo
      ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11)
      RETURNING *`,
      [
        fullname,
        email.toLowerCase().trim(),
        String(phoneNumber),
        password,
        role,
        profile.bio ?? null,
        skillsJson,
        profile.resume ?? null,
        profile.resumeOriginalName ?? null,
        profile.company ?? null,
        profile.profilePhoto ?? "",
      ]
    );

    return formatUser(rows[0]);
  },

  async updateProfile(
    id,
    { fullname, email, phoneNumber, bio, skills, resume, resumeOriginalName }
  ) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (fullname !== undefined) {
      fields.push(`fullname = $${paramIndex++}`);
      values.push(fullname);
    }
    if (email !== undefined) {
      fields.push(`email = $${paramIndex++}`);
      values.push(email.toLowerCase().trim());
    }
    if (phoneNumber !== undefined) {
      fields.push(`phone_number = $${paramIndex++}`);
      values.push(String(phoneNumber));
    }
    if (bio !== undefined) {
      fields.push(`bio = $${paramIndex++}`);
      values.push(bio);
    }
    if (skills !== undefined) {
      fields.push(`skills = $${paramIndex++}::jsonb`);
      values.push(JSON.stringify(skills));
    }
    if (resume !== undefined) {
      fields.push(`resume = $${paramIndex++}`);
      values.push(resume);
    }
    if (resumeOriginalName !== undefined) {
      fields.push(`resume_original_name = $${paramIndex++}`);
      values.push(resumeOriginalName);
    }

    if (fields.length > 0) {
      fields.push("updated_at = NOW()");
      values.push(id);
      const { rows } = await getPool().query(
        `UPDATE users SET ${fields.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
        values
      );
      return formatUser(rows[0]);
    }

    return this.findById(id);
  },

  async count({ role } = {}) {
    if (role) {
      const { rows } = await getPool().query(
        "SELECT COUNT(*) AS total FROM users WHERE role = $1",
        [role]
      );
      return Number(rows[0].total);
    }
    const { rows } = await getPool().query("SELECT COUNT(*) AS total FROM users");
    return Number(rows[0].total);
  },

  async findAll({ role, keyword } = {}) {
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (role) {
      conditions.push(`role = $${paramIndex++}`);
      params.push(role);
    }

    if (keyword) {
      const like = `%${keyword}%`;
      conditions.push(
        `(fullname ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`
      );
      params.push(like);
      paramIndex++;
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await getPool().query(
      `SELECT * FROM users ${whereClause} ORDER BY created_at DESC`,
      params
    );

    return rows.map((row) => formatUser(row));
  },

  async deleteById(id) {
    const { rows } = await getPool().query(
      "DELETE FROM users WHERE id = $1 RETURNING *",
      [id]
    );
    return formatUser(rows[0]);
  },
};
