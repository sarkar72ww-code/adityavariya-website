import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { HeroArt } from "@/components/hero-art";
import { pairs } from "@/components/ui";
import { getContent } from "@/lib/content";
import { q } from "@/lib/db";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  const [c, services, results, h] = await Promise.all([
    getContent(), q("SELECT * FROM services WHERE published ORDER BY sort, id"),
    q("SELECT * FROM portfolio WHERE published AND verified ORDER BY sort, id LIMIT 3"), headers()]);
  const site = process.env.SITE_URL || "https://adityavariya.in";
  const ld = { "@context": "https://schema.org", "@type": "ProfessionalService", name: "Aditya Variya", url: site, image: `${site}/og.png`, areaServed: "Worldwide", founder: { "@type": "Person", name: "Aditya Variya" }, ...(c.email && { email: c.email }) };
  return (
    <>
      <script type="application/ld+json" nonce={h.get("x-nonce") ?? undefined} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replaceAll("<", "\\u003c") }} />
      <section className="hero band"><div className="wrap">
        <div><h1>{c.home_title}</h1><p className="lead">{c.home_intro}</p>
          <p className="actions"><Link className="btn hot" href="/book">Book a consultation</Link><Link className="btn line" href="/services">See services</Link></p></div>
        <HeroArt />
      </div></section>
      <section className="band"><div className="wrap">
        <h2>{c.home_services}</h2>
        <ul className="service-list">{services.map((s) => <li key={s.id}><Link href={`/services#${s.slug}`}><b>{s.title}</b><span>{s.summary}</span></Link></li>)}</ul>
      </div></section>
      {results.length > 0 && <section className="band tint"><div className="wrap"><h2>Verified results</h2>
        <div className="results">{results.map((r) => <article key={r.id}><p className="metric">{r.metric}</p><h3>{r.title}</h3><p>{r.summary}</p></article>)}</div>
        <p><Link href="/results">See all results</Link></p></div></section>}
      <section className="band tint"><div className="wrap">
        <h2>{c.home_steps}</h2>
        <ol className="steps">{pairs(c.home_steps_body).map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </div></section>
      <section className="band promise"><div className="wrap">
        <p className="big" aria-hidden="true">50%</p>
        <div><h2>{c.home_promise}</h2><p>{c.home_promise_body}</p><p><Link href="/refund-policy">Read the Refund Policy</Link></p></div>
      </div></section>
      <section className="band"><div className="wrap founder">
        <img src="/media/founder" alt="Aditya Variya, founder" width="360" height="360" loading="lazy" />
        <div><h2>{c.home_founder}</h2><p className="lead">{c.home_founder_body}</p><p className="actions"><Link className="btn" href="/book">Book a consultation</Link><Link href="/about">More about the agency</Link></p></div>
      </div></section>
    </>
  );
}
