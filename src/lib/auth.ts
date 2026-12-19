import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { query, queryOne } from "./db";
import type { TenantRow } from "./types";

export const SESSION_COOKIE = "zezha_session";

export interface UserRow {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  is_admin: number;
  created_at: string;
}

export type SessionUser = Omit<UserRow, "password_hash">;

function cookieOptions(expires: Date) {
  const secure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === "true"
      : process.env.NODE_ENV === "production";
  return { httpOnly: true, sameSite: "lax" as const, path: "/", secure, expires };
}

export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 30 * 24 * 3600 * 1000);
  await query(`INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)`, [
    token,
    userId,
    expires.toISOString(),
  ]);
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(expires));
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await query(`DELETE FROM sessions WHERE token = $1`, [token]);
  store.set(SESSION_COOKIE, "", { ...cookieOptions(new Date(0)) });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await queryOne<SessionUser>(
    `SELECT u.id, u.email, u.name, u.is_admin, u.created_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > $2`,
    [token, new Date().toISOString()]
  );
  return row ?? null;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.is_admin) redirect("/dashboard");
  return user;
}

export async function getTenantForUser(userId: number): Promise<TenantRow | null> {
  const row = await queryOne<TenantRow>(`SELECT * FROM tenants WHERE owner_id = $1 ORDER BY id ASC LIMIT 1`, [userId]);
  return row ?? null;
}

export async function requireTenant(): Promise<{ user: SessionUser; tenant: TenantRow }> {
  const user = await requireUser();
  const tenant = await getTenantForUser(user.id);
  if (!tenant) {
    if (user.is_admin) redirect("/admin");
    redirect("/onboarding");
  }
  return { user, tenant };
}
