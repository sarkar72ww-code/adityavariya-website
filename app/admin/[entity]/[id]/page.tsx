import Link from "next/link";
import { notFound } from "next/navigation";
import { createAccessLink, deleteRecord } from "@/app/actions/admin";
import { ActionForm, ConfirmButton } from "@/components/client";
import { RecordForm } from "@/components/record-form";
import { Status } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { one, q, type Row } from "@/lib/db";
import { getEntity } from "@/lib/entities";
import { convert, day, IST, stamp } from "@/lib/time";

const START: Record<string, Row> = { clients: { active: true }, services: { published: true, sort: 99 }, portfolio: { sort: 99 }, projects: { progress: 0, status: "planned" }, bookings: { status: "new", kind: "consultation" }, messages: { status: "new" } };
export default async function Edit({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ client?: string }> }) {
  await requireAdmin();
  const { entity, id } = await params, e = getEntity(entity);
  if (!e || !e.columns.length) notFound();
  if (id === "new") {
    const { client } = await searchParams;
    return <><p><Link href={`/admin/${entity}`}>{e.title}</Link></p><h1>Add {e.one}</h1><div className="panel"><RecordForm entity={entity} row={{ ...START[entity], ...(client && { client_id: client }) }} /></div></>;
  }
  const n = /^\d{1,9}$/.test(id) ? Number(id) : 0;
  const r = await one(`SELECT * FROM ${e.table} WHERE id=$1${e.where ? ` AND ${e.where}` : ""}`, [n]);
  if (!r) notFound();
  const [cd, ct] = (r.confirmed_ist || "").split("T"), theirs = cd ? convert(cd, ct, IST, r.timezone) : "";
  const reply = r.message !== undefined && `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent(entity === "messages" ? `Re: ${r.subject}` : "Your consultation request")}&body=${encodeURIComponent(`Hello ${r.name},\n\n${theirs ? `Your consultation is confirmed for ${theirs}.\n\n` : ""}Regards,\nAditya Variya`)}`;
  const kids = entity === "projects" ? await q("SELECT * FROM updates WHERE project_id=$1 ORDER BY created_at DESC", [n]) : entity === "clients" ? await q("SELECT * FROM projects WHERE client_id=$1 ORDER BY created_at DESC", [n]) : [];
  return <><p><Link href={`/admin/${entity}`}>{e.title}</Link></p><div className="head"><h1>{r.title ?? r.subject ?? r.name}</h1>{reply && <a className="btn" href={reply}>Reply by email</a>}</div>
    {entity === "bookings" && <div className="panel facts"><p><b>Received</b>{stamp(r.created_at)}</p>{r.preferred_date && <><p><b>Client asked for</b>{day(r.preferred_date)}, {r.preferred_time} ({r.timezone})</p><p><b>Your time</b>{convert(r.preferred_date, r.preferred_time, r.timezone, IST)}</p></>}{theirs && <p><b>Confirmed, client&apos;s time</b>{theirs}</p>}</div>}
    {entity === "clients" && <section className="panel"><h2>Client login</h2><p>{r.password_hash ? "This client has set a password." : "This client has not set a password yet."}</p><ActionForm action={createAccessLink.bind(null, n)} submit={r.password_hash ? "Create reset link" : "Create invitation link"} /></section>}
    {entity === "projects" && <section className="panel"><div className="head"><h2>Reports and updates</h2><Link className="btn small" href={`/admin/projects/${n}/updates/new`}>Add report or update</Link></div>
      {kids.length ? <ul className="rows">{kids.map((k) => <li key={k.id}><Link href={`/admin/projects/${n}/updates/${k.id}`}>{k.title}</Link><span>{k.published ? "Visible to client" : "Draft"}, {day(k.created_at)}</span></li>)}</ul> : <p>Nothing written yet. The client sees only entries you publish.</p>}</section>}
    {entity === "clients" && <section className="panel"><div className="head"><h2>Projects</h2><Link className="btn small" href={`/admin/projects/new?client=${n}`}>Add project</Link></div>{kids.length ? <ul className="rows">{kids.map((k) => <li key={k.id}><Link href={`/admin/projects/${k.id}`}>{k.title}</Link><Status value={k.status} /></li>)}</ul> : <p>No projects yet.</p>}</section>}
    <section className="panel"><RecordForm entity={entity} row={r} id={n} /></section>
    <ConfirmButton action={deleteRecord.bind(null, entity, n, `/admin/${entity}`)} ask={entity === "clients" ? "Delete this client with all their projects and reports? This cannot be undone." : entity === "projects" ? "Delete this project and its reports? This cannot be undone." : `Delete this ${e.one}? This cannot be undone.`}>Delete {e.one}</ConfirmButton></>;
}
