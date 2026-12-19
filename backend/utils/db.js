import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.resolve(__dirname, "../schema.sql");

let pool = null;

function getPoolConfig() {
  const connectionString =
    process.env.DATABASE_URL ||
    process.env.SUPABASE_DB_URL ||
    process.env.POSTGRES_URL;

  if (connectionString) {
    const parsed = new URL(connectionString);
    const sslMode = (parsed.searchParams.get("sslmode") || "").toLowerCase();
    const isSupabase =
      parsed.hostname.endsWith(".supabase.co") ||
      parsed.hostname.endsWith(".supabase.com");
    const useSsl =
      process.env.PGSSL === "true" ||
      process.env.DATABASE_SSL === "true" ||
      isSupabase ||
      ["require", "verify-ca", "verify-full"].includes(sslMode) ||
      parsed.searchParams.get("ssl") === "true" ||
      (process.env.NODE_ENV === "production" &&
        parsed.hostname !== "localhost" &&
        parsed.hostname !== "127.0.0.1");

    // Strip sslmode from URL so explicit ssl config controls TLS verification cleanly.
    parsed.searchParams.delete("sslmode");

    return {
      connectionString: parsed.toString(),
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: 10,
    };
  }

  const useSsl =
    process.env.PGSSL === "true" || process.env.DATABASE_SSL === "true";

  return {
    host: process.env.PGHOST || "127.0.0.1",
    port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD ?? "",
    database: process.env.PGDATABASE || "jobportal",
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    max: 10,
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
 * Safely parse a PostgreSQL JSONB/text array column into a string array.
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
 * Return the active PostgreSQL connection pool.
 * @returns {import("pg").Pool}
 */
export function getPool() {
  if (!pool) {
    throw new Error(
      "PostgreSQL pool has not been initialized. Call connectDB() first."
    );
  }
  return pool;
}

/**
 * Initialize the PostgreSQL (Supabase) connection pool, verify connectivity,
 * and ensure tables/indexes from `schema.sql` exist.
 */
const connectDB = async () => {
  const config = getPoolConfig();
  pool = new Pool(config);

  const client = await pool.connect();
  try {
    const schemaSql = fs.readFileSync(SCHEMA_PATH, "utf8");
    await client.query(schemaSql);
    console.log("PostgreSQL (Supabase) connected and schema verified");
  } finally {
    client.release();
  }

  return pool;
};

/**
 * Close the PostgreSQL connection pool gracefully.
 */
export async function disconnectDB() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export default connectDB;
