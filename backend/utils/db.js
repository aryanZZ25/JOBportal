import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.resolve(__dirname, "../schema.sql");

let pool = null;

function getDbConfig() {
  if (process.env.MYSQL_URL) {
    const parsed = new URL(process.env.MYSQL_URL);
    const sslMode = (
      parsed.searchParams.get("ssl-mode") ||
      parsed.searchParams.get("sslmode") ||
      ""
    ).toUpperCase();
    const useSsl =
      process.env.MYSQL_SSL === "true" ||
      parsed.protocol === "mysqls:" ||
      parsed.hostname.endsWith(".tidbcloud.com") ||
      parsed.searchParams.get("ssl") === "true" ||
      ["REQUIRED", "VERIFY_CA", "VERIFY_IDENTITY", "PREFERRED"].includes(sslMode);

    return {
      host: parsed.hostname || "127.0.0.1",
      port: parsed.port ? Number(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username || "root"),
      password: decodeURIComponent(parsed.password || ""),
      database: parsed.pathname.replace(/^\//, "") || "jobportal",
      ssl: useSsl ? { minVersion: "TLSv1.2", rejectUnauthorized: false } : undefined,
    };
  }

  return {
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: process.env.MYSQL_PORT ? Number(process.env.MYSQL_PORT) : 3306,
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE || "jobportal",
    ssl:
      process.env.MYSQL_SSL === "true"
        ? { rejectUnauthorized: false }
        : undefined,
  };
}

/**
 * Validate that a route/body ID is a positive integer string and parse it.
 * @param {string|number} value
 * @returns {number|null}
 */
export function parseValidId(value) {
  const str = String(value ?? "").trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

/**
 * Safely parse a MySQL JSON column value into an array.
 * @param {unknown} raw
 * @returns {string[]}
 */
export function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Return the active MySQL connection pool.
 * @returns {import("mysql2/promise").Pool}
 */
export function getPool() {
  if (!pool) {
    throw new Error("MySQL pool has not been initialized. Call connectDB() first.");
  }
  return pool;
}

/**
 * Initialize the MySQL connection pool, ensure the database and tables exist,
 * and verify connectivity.
 */
const connectDB = async () => {
  const config = getDbConfig();

  if (process.env.MYSQL_AUTO_CREATE_DB !== "false") {
    try {
      const bootstrapConn = await mysql.createConnection({
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password,
        ssl: config.ssl,
      });
      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${config.database.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await bootstrapConn.end();
    } catch (error) {
      // Managed MySQL instances often pre-provision the database and restrict CREATE DATABASE.
      console.warn("Skipping database auto-creation:", error.message);
    }
  }

  pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    ssl: config.ssl,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
  });

  const conn = await pool.getConnection();
  try {
    const schemaSql = fs.readFileSync(SCHEMA_PATH, "utf8");
    await conn.query(schemaSql);
    console.log(`MySQL connected (${config.host}:${config.port}/${config.database})`);
  } finally {
    conn.release();
  }

  return pool;
};

/**
 * Close the MySQL connection pool gracefully.
 */
export async function disconnectDB() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export default connectDB;
