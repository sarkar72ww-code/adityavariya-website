import type { Metadata } from "next";
import { PageHead, RichText } from "@/components/ui";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { title: "Privacy Policy", description: "How adityavariya.in collects, uses and protects your information.", alternates: { canonical: "/privacy" } };
export default async function Policy() {
  const c = await getContent();
  return <><PageHead title="Privacy Policy" intro={`Last updated ${c.privacy_date}`} /><section className="band"><div className="wrap"><RichText text={c.privacy_body} /></div></section></>;
}
