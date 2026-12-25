import Link from "next/link";
import { notFound } from "next/navigation";
import { saveContent } from "@/app/actions/admin";
import { ActionForm } from "@/components/client";
import { requireAdmin } from "@/lib/auth";
import { getContent, GROUPS } from "@/lib/content";
export default async function Group({ params }: { params: Promise<{ group: string }> }) {
  await requireAdmin();
  const { group } = await params, g = GROUPS.find((x) => x.id === group);
  if (!g) notFound();
  const c = await getContent();
  return <><p><Link href="/admin/content">Website content</Link></p><div className="head"><h1>{g.title}</h1><a className="btn line" href={g.path} target="_blank" rel="noopener">View page</a></div>
    <div className="panel"><p className="hint">In long text, start a line with ## for a heading or - for a list. Leave an empty line between paragraphs.</p><ActionForm action={saveContent.bind(null, g.id)} submit="Save changes">
      {g.fields.map((f) => <label key={f.key}>{f.label}{f.long ? <textarea id={f.key} name={f.key} rows={f.value.length > 700 ? 26 : 5} defaultValue={c[f.key]} /> : <input id={f.key} name={f.key} defaultValue={c[f.key]} />}</label>)}
    </ActionForm></div></>;
}
