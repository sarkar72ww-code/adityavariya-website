"use server";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/client";
import { audit, clientIp, currentUser, digest, endSession, recordAttempt, startSession, tooMany } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/password.mjs";

const g = globalThis as unknown as { dummyHash?: Promise<string> };

export async function login(_: FormState, d: FormData): Promise<FormState> {
  const email = String(d.get("email") ?? "").trim().toLowerCase().slice(0, 200), password = String(d.get("password") ?? "").slice(0, 200);
  const ip = await clientIp(), pair = `login:${ip}:${email}`, all = `login:${ip}`, account = `login@${email}`;
  if (await tooMany(pair, 6, 15) || await tooMany(all, 30, 15) || await tooMany(account, 60, 15))
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  await recordAttempt(pair, all, account); // counted before checking, so parallel guesses are counted too
  const u = await one("SELECT id, role, password_hash FROM users WHERE lower(email)=$1 AND active", [email]);
  // Unknown accounts take the same time as known ones.
  const good = await verifyPassword(password, u?.password_hash ?? (await (g.dummyHash ??= hashPassword("not-a-real-password"))));
  if (!u?.password_hash || !good) return { error: "The email or password is incorrect." };
  await q("DELETE FROM attempts WHERE key=$1", [pair]);
  await startSession(u as { id: number; role: "admin" | "client" });
  redirect(u.role === "admin" ? "/admin" : "/portal");
}
export async function logout() { await endSession(); redirect("/login"); }

export async function requestReset(_: FormState, d: FormData): Promise<FormState> {
  const key = `reset:${await clientIp()}`;
  if (await tooMany(key, 5, 60)) return { error: "Too many requests. Please try again in an hour." };
  await recordAttempt(key);
  await q("INSERT INTO reset_requests (user_id) SELECT id FROM users WHERE lower(email)=$1 AND role='client' AND active ON CONFLICT DO NOTHING", [String(d.get("email") ?? "").trim().toLowerCase()]);
  return { ok: "If that email matches a client account, the founder has been asked to send you a reset link." };
}
export async function setPassword(token: string, _: FormState, d: FormData): Promise<FormState> {
  const password = String(d.get("password") ?? ""), bad = passwordProblem(password);
  if (bad) return { error: bad };
  if (password !== d.get("repeat")) return { error: "The two passwords do not match." };
  const hash = await hashPassword(password);
  const used = await one("DELETE FROM access_links WHERE token_hash=$1 AND expires_at > now() RETURNING user_id", [digest(String(token))]);
  if (!used) return { error: "This link has expired. Please ask for a new one." };
  await q("UPDATE users SET password_hash=$1 WHERE id=$2", [hash, used.user_id]);
  await q("DELETE FROM sessions WHERE user_id=$1", [used.user_id]);
  await q("DELETE FROM reset_requests WHERE user_id=$1", [used.user_id]);
  redirect("/login?set=1");
}
export async function changePassword(_: FormState, d: FormData): Promise<FormState> {
  const u = await currentUser();
  if (!u) redirect("/login");
  const key = `change:${u.id}`;
  if (await tooMany(key, 6, 15)) return { error: "Too many attempts. Please wait 15 minutes." };
  await recordAttempt(key);
  const row = await one("SELECT password_hash FROM users WHERE id=$1", [u.id]);
  if (!(await verifyPassword(String(d.get("current") ?? ""), row!.password_hash))) return { error: "Your current password is incorrect." };
  const password = String(d.get("password") ?? ""), bad = passwordProblem(password);
  if (bad) return { error: bad };
  if (password !== d.get("repeat")) return { error: "The two new passwords do not match." };
  await q("UPDATE users SET password_hash=$1 WHERE id=$2", [await hashPassword(password), u.id]);
  await q("DELETE FROM sessions WHERE user_id=$1", [u.id]);
  await startSession(u);
  if (u.role === "admin") await audit(u.id, "Changed own password");
  return { ok: "Password changed. Other devices have been signed out." };
}
