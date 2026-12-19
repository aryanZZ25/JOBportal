import { getPool } from "../utils/db.js";

/**
 * Map a MySQL `companies` row into the API company object.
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
    const [rows] = await getPool().execute(
      "SELECT * FROM companies WHERE LOWER(name) = LOWER(?) LIMIT 1",
      [name.trim()]
    );
    return formatCompany(rows[0]);
  },

  async create({ name, description = "", website = "", location, logo = "", userId }) {
    const [result] = await getPool().execute(
      `INSERT INTO companies (name, description, website, location, logo, user_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, description, website, location, logo, userId]
    );
    const [rows] = await getPool().execute(
      "SELECT * FROM companies WHERE id = ? LIMIT 1",
      [result.insertId]
    );
    return formatCompany(rows[0]);
  },

  async findByUserId(userId) {
    const [rows] = await getPool().execute(
      "SELECT * FROM companies WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    return rows.map(formatCompany);
  },

  async findByIdAndUserId(id, userId) {
    const [rows] = await getPool().execute(
      "SELECT * FROM companies WHERE id = ? AND user_id = ? LIMIT 1",
      [id, userId]
    );
    return formatCompany(rows[0]);
  },

  async updateByIdAndUserId(id, userId, { name, location, description, website }) {
    const [result] = await getPool().execute(
      `UPDATE companies
       SET name = ?, location = ?, description = ?, website = ?
       WHERE id = ? AND user_id = ?`,
      [name, location, description, website, id, userId]
    );

    if (result.affectedRows === 0) return null;
    return this.findByIdAndUserId(id, userId);
  },

  async count() {
    const [rows] = await getPool().execute("SELECT COUNT(*) AS total FROM companies");
    return Number(rows[0].total);
  },

  async findAllWithOwner() {
    const [rows] = await getPool().execute(
      `SELECT c.*, u.id AS owner_id, u.fullname AS owner_fullname, u.email AS owner_email
       FROM companies c
       LEFT JOIN users u ON c.user_id = u.id
       ORDER BY c.created_at DESC`
    );
    return rows.map(formatCompany);
  },

  async deleteById(id) {
    const [result] = await getPool().execute("DELETE FROM companies WHERE id = ?", [id]);
    return result.affectedRows > 0;
  },
};
