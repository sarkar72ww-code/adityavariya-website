import type { Metadata } from "next";
import Link from "next/link";
import { lines, PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";
import { q } from "@/lib/db";
export const metadata: Metadata = { title: "Social media growth services", description: "YouTube, Instagram and Facebook growth, content strategy, digital marketing, consultation and account recovery assistance.", alternates: { canonical: "/services" } };
export default async function Services() {
  const [c, list] = await Promise.all([getContent(), q("SELECT * FROM services WHERE published ORDER BY sort, id")]);
  return <><PageHead title={c.services_title} intro={c.services_intro} /><section className="band"><div className="wrap">
    {list.map((s) => {
      const recovery = s.slug === "account-recovery-assistance";
      return <article className="service" id={s.slug} key={s.id}><div><h2>{s.title}</h2><p className="lead">{s.summary}</p>
        <Link href={recovery ? "/account-recovery" : `/book?service=${encodeURIComponent(s.title)}`}>{recovery ? "How recovery assistance works" : "Ask about this service"}</Link></div>
        <ul>{lines(s.points).map((p) => <li key={p}>{p}</li>)}</ul></article>;
    })}
  </div></section></>;
}
