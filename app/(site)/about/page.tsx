import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, RichText } from "@/components/ui";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { title: "About us", description: "Meet the founder-led social media growth agency run by Aditya Variya for clients worldwide.", alternates: { canonical: "/about" } };
export default async function About() {
  const c = await getContent();
  return <><PageHead title={c.about_title} /><section className="band"><div className="wrap founder top-align">
    <figure><img src="/media/founder" alt="Aditya Variya" width="360" height="360" /><figcaption><b>Aditya Variya</b><br />Founder</figcaption></figure>
    <div><RichText text={c.about_body} /><p><Link className="btn" href="/book">Book a consultation</Link></p></div>
  </div></section></>;
}
