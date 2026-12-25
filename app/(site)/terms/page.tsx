import type { Metadata } from "next";
import { PageHead, RichText } from "@/components/ui";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { title: "Terms and Conditions", description: "Terms for using adityavariya.in and our services.", alternates: { canonical: "/terms" } };
export default async function Policy() {
  const c = await getContent();
  return <><PageHead title="Terms and Conditions" intro={`Last updated ${c.terms_date}`} /><section className="band"><div className="wrap"><RichText text={c.terms_body} /></div></section></>;
}
