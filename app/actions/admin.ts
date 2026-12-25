"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/client";
import { audit, digest, newToken, requireAdmin } from "@/lib/auth";
import { GROUPS } from "@/lib/content";
import { one, q, type Row } from "@/lib/db";
import { getEntity } from "@/lib/entities";
import { validZone } from "@/lib/time";

export async function saveRecord(key: string, id: number | null, parent: number | null, _: FormState, d: FormData): Promise<FormState> {
  const admin = await requireAdmin(), e = getEntity(key);
  if (!e) return { error: "Unknown record type." };
  const v: Row = {};
  for (const f of e.fields) {
    const raw = String(d.get(f.name) ?? "").trim();
    if (f.required && !raw) return { error: `${f.label} is required.` };
    if (raw.length > (f.type === "area" ? 20000 : 300)) return { error: `${f.label} is too long.` };
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return { error: "Enter a valid email address." };
    if (f.type === "date" && raw && (!/^\d{4}-\d\d-\d\d$/.test(raw) || Number.isNaN(Date.parse(raw)))) return { error: `${f.label} is not a valid date.` };
    if (f.type === "number" && raw && (!/^-?\d{1,6}$/.test(raw))) return { error: `${f.label} must be a whole number.` };
    if (f.type === "zone" && raw && !validZone(raw)) return { error: "Choose a valid time zone." };
    if (f.options && !f.options.includes(raw)) return { error: `Choose a valid option for ${f.label.toLowerCase()}.` };
    v[f.name] = f.type === "check" ? raw === "on" : f.type === "date" ? raw || null : f.type === "number" ? Number(raw || 0) : f.type === "email" ? raw.toLowerCase() : raw;
  }
  const bad = e.check?.(v);
  if (bad) return { error: bad };
  if (key === "projects") {
    if (!(await one("SELECT 1 FROM users WHERE id=$1 AND role='client'", [Number(v.client_id) || 0]))) return { error: "Choose a client." };
    if (v.start_date && !v.review_date) v.review_date = new Date(Date.parse(v.start_date) + 90 * 864e5).toISOString().slice(0, 10);
  }
  if (key === "updates" && !id) {
    if (!(await one("SELECT 1 FROM projects WHERE id=$1", [parent]))) return { error: "That project no longer exists." };
    v.project_id = parent;
  }
  const where = e.where ? ` AND ${e.where}` : "";
  let saved: Row | undefined;
  try {
    if (id) {
      const cols = Object.keys(v);
      saved = await one(`UPDATE ${e.table} SET ${cols.map((c, i) => `${c}=$${i + 1}`).join(",")} WHERE id=$${cols.length + 1}${where} RETURNING id`, [...Object.values(v), id]);
      if (!saved) return { error: "That record no longer exists." };
      if (key === "clients" && !v.active) await q("DELETE FROM sessions WHERE user_id=$1", [id]);
    } else {
      Object.assign(v, e.fixed);
      const cols = Object.keys(v);
      saved = await one(`INSERT INTO ${e.table} (${cols}) VALUES (${cols.map((_, i) => `$${i + 1}`)}) RETURNING id`, Object.values(v));
    }
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return { error: key === "clients" ? "An account with that email already exists." : "That web address name is already in use." };
    throw err;
  }
  await audit(admin.id, `${id ? "Updated" : "Created"} ${e.one} #${saved!.id}`);
  revalidatePath("/", "layout");
  if (!id && key !== "updates") redirect(`/admin/${key}/${saved!.id}`);
  if (key === "updates") redirect(`/admin/projects/${parent}`);
  return { ok: "Saved." };
}
export async function deleteRecord(key: string, id: number, back: string) {
  const admin = await requireAdmin(), e = getEntity(key);
  if (!e) return;
  await q(`DELETE FROM ${e.table} WHERE id=$1${e.where ? ` AND ${e.where}` : ""}`, [id]);
  await audit(admin.id, `Deleted ${e.one} #${id}`);
  revalidatePath("/", "layout");
  redirect(back.startsWith("/admin/") ? back : "/admin");
}
export async function createAccessLink(clientId: number): Promise<FormState> {
  const admin = await requireAdmin();
  const u = await one("SELECT id FROM users WHERE id=$1 AND role='client' AND active", [clientId]);
  if (!u) return { error: "Turn on “Client can sign in” and save first." };
  const token = newToken();
  await q("DELETE FROM access_links WHERE user_id=$1 OR expires_at < now()", [u.id]);
  await q("INSERT INTO access_links VALUES ($1,$2, now() + interval '48 hours')", [digest(token), u.id]);
  await audit(admin.id, `Created a password link for client #${u.id}`);
  return { ok: "Send this private link to the client yourself. It works once, for 48 hours, and is not shown again.", link: `${process.env.SITE_URL || "http://localhost:3000"}/set-password?token=${token}` };
}
export async function saveContent(group: string, _: FormState, d: FormData): Promise<FormState> {
  const admin = await requireAdmin(), g = GROUPS.find((x) => x.id === group);
  if (!g) return { error: "Unknown page." };
  for (const f of g.fields) {
    const v = String(d.get(f.key) ?? "").replaceAll("\r\n", "\n").trim().slice(0, 40000);
    if (v === f.value) await q("DELETE FROM content WHERE key=$1", [f.key]);
    else await q("INSERT INTO content VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2", [f.key, v]);
  }
  await audit(admin.id, `Edited website content: ${g.title}`);
  revalidatePath("/", "layout");
  return { ok: "Saved. The website is updated." };
}
export async function savePhoto(_: FormState, d: FormData): Promise<FormState> {
  const admin = await requireAdmin(), file = d.get("photo");
  if (!(file instanceof File) || !file.size) return { error: "Choose a photo first." };
  if (file.size > 2 * 1024 * 1024) return { error: "The photo must be smaller than 2 MB." };
  const b = Buffer.from(await file.arrayBuffer());
  const mime = b.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ? "image/jpeg" : b.subarray(0, 8).toString("latin1") === "\x89PNG\r\n\x1a\n" ? "image/png" : b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" ? "image/webp" : "";
  if (!mime) return { error: "Use a JPG, PNG or WebP photo." };
  await q("INSERT INTO media (key,mime,data) VALUES ('founder',$1,$2) ON CONFLICT (key) DO UPDATE SET mime=$1, data=$2, updated_at=now()", [mime, b]);
  await audit(admin.id, "Changed the founder photo");
  return { ok: "Photo saved. It can take five minutes to appear everywhere." };
}
