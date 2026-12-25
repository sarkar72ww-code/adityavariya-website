import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";
import { q } from "@/lib/db";
export const metadata: Metadata = { title: "Growth results and portfolio", description: "Verified social media growth results, published with client confidentiality protected.", alternates: { canonical: "/results" } };
export default async function Results() {
  const [c, list] = await Promise.all([getContent(), q("SELECT * FROM portfolio WHERE published AND verified ORDER BY sort, id")]);
  return <><PageHead title={c.results_title} intro={c.results_intro} /><section className="band"><div className="wrap">
    {list.length ? <div className="results">{list.map((r) => <article key={r.id}><p className="metric">{r.metric}</p><h2>{r.title}</h2><p className="muted">{[r.category, r.period].filter(Boolean).join(", ")}</p><p>{r.summary}</p></article>)}</div>
      : <div className="empty"><h2>Results are being verified</h2><p>We publish a figure only after checking it against platform analytics. In the meantime, ask about relevant experience in your consultation.</p><Link className="btn" href="/book">Book a consultation</Link></div>}
  </div></section></>;
}
