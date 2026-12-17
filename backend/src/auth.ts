import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { query } from "./db.js";

export const sessionCookie = "portfolio_session";
type Admin = { id: number; username: string; password_hash: string };
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export async function adminConfigured() {
  const { rows } = await query("SELECT id FROM admin_users LIMIT 1");
  return rows.length > 0;
}

export async function validCredentials(
  username: string,
  password: string,
): Promise<Admin | null> {
  const { rows } = await query(
    "SELECT id, username, password_hash FROM admin_users WHERE username = ? LIMIT 1",
    [username],
  );
  const admin = rows[0] as Admin | undefined;
  if (!admin) return null;
  const match = /^sha256:([a-f0-9]{32}):([a-f0-9]{64})$/.exec(
    admin.password_hash,
  );
  if (!match) return null;
  const actual = createHash("sha256")
    .update(match[1] + password)
    .digest();
  return timingSafeEqual(actual, Buffer.from(match[2], "hex")) ? admin : null;
}

function tokenFrom(request: Request) {
  return request.headers
    .get("cookie")
    ?.split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${sessionCookie}=`))
    ?.slice(sessionCookie.length + 1);
}

export async function authenticatedAdmin(request: Request) {
  const token = tokenFrom(request);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const { rows } = await query(
    "SELECT s.admin_id, s.credential_version, u.password_hash FROM sessions s JOIN admin_users u ON u.id = s.admin_id WHERE s.id = ? AND s.expires_at > ?",
    [digest(token), Date.now()],
  );
  const row = rows[0];
  if (rows.length !== 1 || row.credential_version !== digest(String(row.password_hash))) return null;
  return { id: String(row.admin_id), credentialVersion: String(row.credential_version) };
}
export async function isAuthenticated(request: Request) {
  return Boolean(await authenticatedAdmin(request));
}

function cookie(value: string, maxAge: number) {
  return `${sessionCookie}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}

export async function createSession(admin: Admin) {
  const token = randomBytes(32).toString("hex");
  await query("DELETE FROM sessions WHERE expires_at < ?", [Date.now()]);
  await query(
    "INSERT INTO sessions (id, admin_id, expires_at, credential_version) VALUES (?, ?, ?, ?)",
    [
      digest(token),
      admin.id,
      Date.now() + 12 * 60 * 60_000,
      digest(admin.password_hash),
    ],
  );
  return cookie(token, 12 * 60 * 60);
}

export async function destroySession(request: Request) {
  const token = tokenFrom(request);
  if (token && /^[a-f0-9]{64}$/.test(token))
    await query("DELETE FROM sessions WHERE id = ?", [digest(token)]);
  return cookie("", 0);
}

