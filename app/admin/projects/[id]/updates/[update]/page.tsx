import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteRecord } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/client";
import { RecordForm } from "@/components/record-form";
import { requireAdmin } from "@/lib/auth";
import { one } from "@/lib/db";
const num = (s: string) => (/^\d{1,9}$/.test(s) ? Number(s) : 0);
export default async function Update({ params }: { params: Promise<{ id: string; update: string }> }) {
  await requireAdmin();
  const { id, update } = await params, pid = num(id), project = await one("SELECT id, title FROM projects WHERE id=$1", [pid]);
  if (!project) notFound();
  const row = update === "new" ? { kind: "update" } : await one("SELECT * FROM updates WHERE id=$1 AND project_id=$2", [num(update), pid]);
  if (!row) notFound();
  return <><p><Link href={`/admin/projects/${pid}`}>{project.title}</Link></p><h1>{update === "new" ? "Add report or update" : "Edit report or update"}</h1>
    <div className="panel"><RecordForm entity="updates" row={row} id={update === "new" ? null : num(update)} parent={pid} /></div>
    {update !== "new" && <ConfirmButton action={deleteRecord.bind(null, "updates", num(update), `/admin/projects/${pid}`)} ask="Delete this entry? This cannot be undone.">Delete entry</ConfirmButton>}</>;
}
