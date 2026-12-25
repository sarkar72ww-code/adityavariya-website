"use server";
import type { FormState } from "@/components/client";
import { clientIp, recordAttempt, tooMany } from "@/lib/auth";
import { q } from "@/lib/db";
import { validZone } from "@/lib/time";

const text = (d: FormData, k: string, max: number) => String(d.get(k) ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function guard(d: FormData): Promise<FormState | null> {
  if (d.get("website_url")) return { ok: "Thank you. Your message has been received." }; // a bot filled the hidden field
  if (!text(d, "name", 100)) return { error: "Please enter your name." };
  if (!EMAIL.test(text(d, "email", 200))) return { error: "Please enter a valid email address." };
  if (!text(d, "message", 4000)) return { error: "Please write a short message." };
  if (d.get("agree") !== "on") return { error: "Please agree to the Privacy Policy to continue." };
  const key = `form:${await clientIp()}`;
  if (await tooMany(key, 6, 60)) return { error: "Too many messages from this connection. Please try again in an hour." };
  await recordAttempt(key);
  return null;
}
export async function sendBooking(kind: "consultation" | "recovery", _: FormState, d: FormData): Promise<FormState> {
  if (kind !== "consultation" && kind !== "recovery") return { error: "Please reload the page and try again." };
  const stop = await guard(d);
  if (stop) return stop;
  const zone = text(d, "timezone", 60), date = text(d, "preferred_date", 10), time = text(d, "preferred_time", 5);
  if (!validZone(zone)) return { error: "Please choose your time zone." };
  if (kind === "consultation") {
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || Number.isNaN(Date.parse(date)) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return { error: "Please choose a preferred date and time." };
    if (Date.parse(date) < Date.now() - 2 * 864e5) return { error: "Please choose a date in the future." };
  }
  await q(`INSERT INTO bookings (kind,name,email,country,timezone,service,link,preferred_date,preferred_time,message) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [kind, text(d, "name", 100), text(d, "email", 200), text(d, "country", 80), zone, text(d, "service", 120), text(d, "link", 300), kind === "consultation" ? date : null, kind === "consultation" ? time : "", text(d, "message", 4000)]);
  return { ok: kind === "consultation" ? "Your request has been received. The founder will reply by email to confirm the time." : "Your request has been received. The founder will review it and reply by email." };
}
export async function sendMessage(_: FormState, d: FormData): Promise<FormState> {
  const stop = await guard(d);
  if (stop) return stop;
  await q("INSERT INTO messages (name,email,subject,message) VALUES ($1,$2,$3,$4)", [text(d, "name", 100), text(d, "email", 200), text(d, "subject", 150), text(d, "message", 4000)]);
  return { ok: "Your message has been received. The founder will reply by email." };
}
