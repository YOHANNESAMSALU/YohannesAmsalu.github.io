import { readFileSync } from "node:fs";
import {
  createPool,
  type Pool,
  type RowDataPacket,
  type ResultSetHeader,
} from "mysql2/promise";
import { seedContent } from "./seed.js";

type Param = string | number | null;
type Row = Record<string, unknown>;
const globalDb = globalThis as unknown as { portfolioDb?: Pool };

function connection(): Pool {
  if (globalDb.portfolioDb) return globalDb.portfolioDb;
  const url = process.env.DATABASE_URL;
  if (url && !url.startsWith("mysql://"))
    throw new Error("DATABASE_URL must be a MySQL connection URL.");
  const parsed = url ? new URL(url) : undefined;
  const host = parsed?.hostname || process.env.DB_HOST;
  const port = Number(parsed?.port || process.env.DB_PORT || 3306);
  const user = parsed
    ? decodeURIComponent(parsed.username)
    : process.env.DB_USER;
  const password = parsed
    ? decodeURIComponent(parsed.password)
    : process.env.DB_PASSWORD;
  const database = parsed
    ? decodeURIComponent(parsed.pathname.slice(1))
    : process.env.DB_NAME;
  if (
    !host ||
    !user ||
    !database ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  )
    throw new Error(
      "Set valid DB_HOST, DB_PORT, DB_USER, and DB_NAME in backend/.env.",
    );
  globalDb.portfolioDb = createPool({
    host,
    port,
    user,
    password,
    database,
    connectionLimit: 5,
    ...(process.env.DATABASE_SSL === "true"
      ? {
          ssl: {
            rejectUnauthorized: true,
            ...(process.env.DATABASE_SSL_CA || process.env.DATABASE_SSL_CA_PEM
              ? {
                  ca:
                    process.env.DATABASE_SSL_CA_PEM?.replace(/\\n/g, "\n") ||
                    readFileSync(process.env.DATABASE_SSL_CA!, "utf8"),
                }
              : {}),
          },
        }
      : {}),
  });
  return globalDb.portfolioDb;
}

export async function query(sql: string, args: Param[] = []) {
  const [result] = await connection().execute<
    RowDataPacket[] | ResultSetHeader
  >(sql, args);
  return {
    rows: (Array.isArray(result) ? result : []) as Row[],
    affected: Array.isArray(result) ? 0 : result.affectedRows,
  };
}

export async function checkDatabase() {
  await query("SELECT 1 FROM portfolio_content LIMIT 1");
  await query("SELECT 1 FROM admin_users LIMIT 1");
  await query("SELECT 1 FROM sessions LIMIT 1");
  await query("SELECT 1 FROM inquiries LIMIT 1");
  await query("SELECT 1 FROM rate_limits LIMIT 1");
  await query(
    "INSERT IGNORE INTO portfolio_content (id, payload, revision) VALUES (?, ?, 1)",
    ["main", JSON.stringify(seedContent)],
  );
}

export async function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  await query("DELETE FROM rate_limits WHERE expires_at < ?", [now]);
  await query(
    "INSERT INTO rate_limits (id, hits, expires_at) VALUES (?, 1, ?) ON DUPLICATE KEY UPDATE hits = hits + 1",
    [key, now + windowMs],
  );
  const { rows } = await query("SELECT hits FROM rate_limits WHERE id = ?", [
    key,
  ]);
  return Number(rows[0]?.hits) <= limit;
}

export async function closeDatabase() {
  if (globalDb.portfolioDb) await globalDb.portfolioDb.end();
  globalDb.portfolioDb = undefined;
}
