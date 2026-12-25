import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { one, q } from "./db";

const prod = process.env.NODE_ENV === "production";
const COOKIE = prod ? "__Host-session" : "session";
const HOURS = { admin: 12, client: 24 * 7 } as const;
export type User = { id: number; role: "admin" | "client"; name: string; email: string; timezone: string };

// Only hashes of tokens are stored, so a leaked database cannot be used to sign in.
export const digest = (t: string) => createHash("sha256").update(t).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

export async function startSession(user: { id: number; role: "admin" | "client" }) {
  const token = newToken(), hours = HOURS[user.role];
  await q("DELETE FROM sessions WHERE expires_at < now()");
  await q("INSERT INTO sessions VALUES ($1,$2, now() + $3 * interval '1 hour')", [digest(token), user.id, hours]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: prod, sameSite: "lax", path: "/", maxAge: hours * 3600 });
}
export async function endSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await q("DELETE FROM sessions WHERE token_hash=$1", [digest(token)]);
  jar.set(COOKIE, "", { httpOnly: true, secure: prod, sameSite: "lax", path: "/", maxAge: 0 });
}
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return ((await one(
    `SELECT u.id, u.role, u.name, u.email, u.timezone FROM sessions s JOIN users u ON u.id=s.user_id
     WHERE s.token_hash=$1 AND s.expires_at > now() AND u.active`, [digest(token)])) as User) ?? null;
});
// Every private page and every private action calls one of these itself.
export async function requireAdmin() {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.role !== "admin") redirect("/portal");
  return u;
}
export async function requireClient() {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.role !== "client") redirect("/admin");
  return u;
}
export async function audit(userId: number, action: string) {
  await q("INSERT INTO audit (user_id, action) VALUES ($1,$2)", [userId, action]);
}

/**
 * The visitor's address. CLIENT_IP_HEADER names a header the host always overwrites (Render/Cloudflare:
 * cf-connecting-ip). Otherwise use the entry added by the nearest proxy; earlier ones can be forged.
 */
export async function clientIp() {
  const h = await headers(), trusted = process.env.CLIENT_IP_HEADER;
  if (trusted) return h.get(trusted)?.trim() || "unknown";
  return h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}
export async function tooMany(key: string, max: number, minutes: number) {
  const r = await one("SELECT count(*)::int n FROM attempts WHERE key=$1 AND at > now() - $2 * interval '1 minute'", [key, minutes]);
  return r!.n >= max;
}
export async function recordAttempt(...keys: string[]) {
  await q("DELETE FROM attempts WHERE at < now() - interval '1 day'");
  for (const k of keys) await q("INSERT INTO attempts (key) VALUES ($1)", [k]);
}
