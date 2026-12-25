import Link from "next/link";
import { Progress, Status } from "@/components/ui";
import { requireClient } from "@/lib/auth";
import { q } from "@/lib/db";
import { day } from "@/lib/time";
export default async function Portal() {
  const u = await requireClient();
  const list = await q(`SELECT p.*, (SELECT max(created_at) FROM updates x WHERE x.project_id=p.id AND x.published) latest FROM projects p WHERE client_id=$1 ORDER BY (status='active') DESC, created_at DESC`, [u.id]);
  return <><h1>Welcome, {u.name}</h1>{list.length ? list.map((p) => <article className="panel" key={p.id}><div className="head"><h2><Link href={`/portal/projects/${p.id}`}>{p.title}</Link></h2><Status value={p.status} /></div><p>{p.service}</p><Progress value={p.progress} /><p className="muted">{p.latest ? `Last update ${day(p.latest)}` : "No updates published yet"}</p></article>)
    : <div className="empty"><h2>Your project is being set up</h2><p>It will appear here as soon as the founder adds it.</p></div>}</>;
}
