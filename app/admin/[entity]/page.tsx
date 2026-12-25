import Link from "next/link";
import { notFound } from "next/navigation";
import { Status } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { q, type Row } from "@/lib/db";
import { getEntity } from "@/lib/entities";
import { convert, day, IST, stamp } from "@/lib/time";

function cell(r: Row, k: string) {
  if (k === "preferred") return r.preferred_date ? convert(r.preferred_date, r.preferred_time, r.timezone, IST) || day(r.preferred_date) : "Not given";
  const v = r[k];
  if (k === "status") return <Status value={v} />;
  if (k === "progress") return `${v}%`;
  if (k === "review_date") return day(v) || "Not set";
  if (v instanceof Date) return stamp(v);
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return v;
}
export default async function List({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const { entity } = await params, sp = await searchParams, e = getEntity(entity);
  if (!e || !e.columns.length) notFound();
  const find = typeof sp.q === "string" ? sp.q.trim() : "", page = Math.max(1, Math.min(10000, Math.floor(Number(sp.page)) || 1)), size = 50;
  const extra = entity === "projects" ? ", (SELECT name FROM users u WHERE u.id=t.client_id) client_name" : "";
  const col = e.fields.find((f) => f.name === "name") ? "name || ' ' || email" : "title";
  const rows = await q(`SELECT t.*${extra} FROM ${e.table} t WHERE ${e.where ?? "true"} AND strpos(lower(${col}), lower($1)) > 0 ORDER BY ${e.order} LIMIT ${size + 1} OFFSET $2`, [find, (page - 1) * size]);
  const link = (p: number) => `/admin/${entity}?${new URLSearchParams({ ...(find && { q: find }), page: String(p) })}`;
  return <><div className="head"><h1>{e.title}</h1><Link className="btn" href={`/admin/${entity}/new`}>Add {e.one}</Link></div>
    <form className="search" role="search"><input id="q" name="q" type="search" defaultValue={find} aria-label={`Search ${e.title.toLowerCase()}`} placeholder="Search" /><button className="btn line">Search</button></form>
    {rows.length ? <div className="table"><table><thead><tr>{e.columns.map(([, t]) => <th key={t}>{t}</th>)}</tr></thead>
      <tbody>{rows.slice(0, size).map((r) => <tr key={r.id}>{e.columns.map(([k, t], i) => <td key={k} data-l={t}>{i ? cell(r, k) : <Link href={`/admin/${entity}/${r.id}`}>{r[k]}</Link>}</td>)}</tr>)}</tbody></table></div>
      : <div className="empty"><p>{find ? "Nothing matches that search." : `No ${e.title.toLowerCase()} yet.`}</p></div>}
    <p className="pager">{page > 1 && <Link href={link(page - 1)}>Previous</Link>}{rows.length > size && <Link href={link(page + 1)}>Next</Link>}</p></>;
}
