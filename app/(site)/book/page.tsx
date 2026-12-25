import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";
import { q } from "@/lib/db";
import { BookingForm } from "./form";
export const metadata: Metadata = { title: "Book a consultation", description: "Request a social media consultation in your own time zone. Confirmed personally by the founder.", alternates: { canonical: "/book" } };
export default async function Book({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [c, list, sp] = await Promise.all([getContent(), q("SELECT title FROM services WHERE published ORDER BY sort, id"), searchParams]);
  return <><PageHead title={c.book_title} intro={c.book_intro} /><section className="band"><div className="wrap two">
    <div className="panel"><BookingForm kind="consultation" services={list.map((s) => s.title)} service={sp.service} /></div>
    <aside className="prose"><h2>What happens next</h2><ul><li>The founder reviews your request.</li><li>You receive a personal reply confirming the time in your time zone.</li><li>After the consultation, scope, fee and payment details are shared privately.</li></ul><h2>Time zone</h2><p>{c.hours}</p></aside>
  </div></section></>;
}
