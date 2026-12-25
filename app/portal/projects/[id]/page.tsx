import Link from "next/link";
import { notFound } from "next/navigation";
import { label, pairs, Progress, RichText, Status } from "@/components/ui";
import { requireClient } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { day } from "@/lib/time";
export default async function Project({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireClient(), { id } = await params;
  // The owner check is part of the query: another client's project simply does not exist here.
  const p = await one("SELECT * FROM projects WHERE id=$1 AND client_id=$2", [/^\d{1,9}$/.test(id) ? id : 0, u.id]);
  if (!p) notFound();
  const list = await q("SELECT * FROM updates WHERE project_id=$1 AND published ORDER BY created_at DESC, id DESC", [p.id]);
  return <><p><Link href="/portal">My projects</Link></p><div className="head"><h1>{p.title}</h1><Status value={p.status} /></div>
    <div className="panel"><Progress value={p.progress} /><div className="facts">{[["Service", p.service], ["Agreed target", p.target], ["Started", day(p.start_date)], ["Target review", day(p.review_date)]].filter(([, v]) => v).map(([k, v]) => <p key={k}><b>{k}</b>{v}</p>)}</div>{p.summary && <RichText text={p.summary} />}</div>
    <h2>Reports and updates</h2>{list.length ? list.map((r) => <article className="panel" key={r.id}><p className="muted">{[label(r.kind), r.period, day(r.created_at)].filter(Boolean).join(", ")}</p><h3>{r.title}</h3>
      {r.metrics && <dl className="metrics">{pairs(r.metrics).map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}<RichText text={r.body} /></article>) : <div className="empty"><p>Your first report will appear here.</p></div>}</>;
}
