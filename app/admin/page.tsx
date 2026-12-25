import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { day, stamp } from "@/lib/time";
export default async function Overview() {
  const u = await requireAdmin();
  const [n, inbox, resets, reviews] = await Promise.all([
    one(`SELECT (SELECT count(*) FROM bookings WHERE status='new')::int b, (SELECT count(*) FROM messages WHERE status='new')::int m,
      (SELECT count(*) FROM projects WHERE status='active')::int p, (SELECT count(*) FROM users WHERE role='client' AND active)::int c`),
    q(`SELECT 'bookings' t, id, name, service AS about, created_at FROM bookings WHERE status='new' UNION ALL SELECT 'messages', id, name, subject, created_at FROM messages WHERE status='new' ORDER BY created_at DESC LIMIT 12`),
    q("SELECT u.id, u.name, r.created_at FROM reset_requests r JOIN users u ON u.id=r.user_id ORDER BY r.created_at"),
    q("SELECT p.id, p.title, p.review_date, u.name FROM projects p JOIN users u ON u.id=p.client_id WHERE p.status='active' AND p.review_date IS NOT NULL ORDER BY p.review_date LIMIT 6")]);
  return <><h1>Hello, {u.name}</h1>
    <div className="counts">{([["bookings", n!.b, "New bookings"], ["messages", n!.m, "New messages"], ["projects", n!.p, "Active projects"], ["clients", n!.c, "Clients"]] as const).map(([k, v, t]) => <Link key={k} href={`/admin/${k}`}><b>{v}</b>{t}</Link>)}</div>
    {resets.length > 0 && <section className="panel"><h2>Password resets to send</h2><ul className="rows">{resets.map((r) => <li key={r.id}><Link href={`/admin/clients/${r.id}`}>{r.name}</Link><span>{stamp(r.created_at)}</span></li>)}</ul></section>}
    <section className="panel"><h2>Waiting for your reply</h2>{inbox.length ? <ul className="rows">{inbox.map((r) => <li key={r.t + r.id}><Link href={`/admin/${r.t}/${r.id}`}>{r.name}: {r.about || "No subject"}</Link><span>{stamp(r.created_at)}</span></li>)}</ul> : <p>You are up to date.</p>}</section>
    <section className="panel"><h2>Upcoming target reviews</h2>{reviews.length ? <ul className="rows">{reviews.map((r) => <li key={r.id}><Link href={`/admin/projects/${r.id}`}>{r.title}, {r.name}</Link><span>{day(r.review_date)}</span></li>)}</ul> : <p>Active projects with a review date appear here.</p>}</section></>;
}
