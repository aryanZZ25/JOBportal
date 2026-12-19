import { getPool } from "../utils/db.js";

/**
 * Map a PostgreSQL `companies` row into the API company object.
 * @param {object} row
 */
export function formatCompany(row) {
  if (!row) return null;

  const owner =
    row.owner_id !== undefined
      ? {
          _id: String(row.owner_id),
          fullname: row.owner_fullname,
          email: row.owner_email,
        }
      : String(row.user_id);

  return {
    _id: String(row.id),
    name: row.name,
    description: row.description ?? "",
    website: row.website ?? "",
    location: row.location,
    logo: row.logo ?? "",
    userId: owner,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const Company = {
  async findByNameCaseInsensitive(name) {
    const { rows } = await getPool().query(
      "SELECT * FROM companies WHERE LOWER(name) = LOWER($1) LIMIT 1",
      [name.trim()]
    );
    return formatCompany(rows[0]);
  },

  async create({ name, description = "", website = "", location, logo = "", userId }) {
    const { rows } = await getPool().query(
      `INSERT INTO companies (name, description, website, location, logo, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, description, website, location, logo, userId]
    );
    return formatCompany(rows[0]);
  },

  async findByUserId(userId) {
    const { rows } = await getPool().query(
      "SELECT * FROM companies WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    return rows.map(formatCompany);
  },

  async findByIdAndUserId(id, userId) {
    const { rows } = await getPool().query(
      "SELECT * FROM companies WHERE id = $1 AND user_id = $2 LIMIT 1",
      [id, userId]
    );
    return formatCompany(rows[0]);
  },

  async updateByIdAndUserId(id, userId, { name, location, description, website }) {
    const { rows } = await getPool().query(
      `UPDATE companies
       SET name = $1, location = $2, description = $3, website = $4, updated_at = NOW()
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [name, location, description, website, id, userId]
    );

    return formatCompany(rows[0]);
  },

  async count() {
    const { rows } = await getPool().query("SELECT COUNT(*) AS total FROM companies");
    return Number(rows[0].total);
  },

  async findAllWithOwner() {
    const { rows } = await getPool().query(
      `SELECT c.*, u.id AS owner_id, u.fullname AS owner_fullname, u.email AS owner_email
       FROM companies c
       LEFT JOIN users u ON c.user_id = u.id
       ORDER BY c.created_at DESC`
    );
    return rows.map(formatCompany);
  },

  async deleteById(id) {
    const { rowCount } = await getPool().query(
      "DELETE FROM companies WHERE id = $1",
      [id]
    );
    return rowCount > 0;
  },
};
