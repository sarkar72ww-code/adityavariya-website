import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { GROUPS } from "@/lib/content";
export default async function Content() {
  await requireAdmin();
  return <><h1>Website content</h1><p>Edit the words on each page. Services and portfolio results have their own sections.</p><div className="panel"><ul className="rows">{GROUPS.map((g) => <li key={g.id}><Link href={`/admin/content/${g.id}`}>{g.title}</Link></li>)}</ul></div></>;
}
