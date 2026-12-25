import type { Metadata } from "next";
import { PageHead, RichText } from "@/components/ui";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { title: "Refund Policy", description: "50% service fee refund if the agreed growth target is not achieved within 90 days, subject to agreed terms.", alternates: { canonical: "/refund-policy" } };
export default async function Policy() {
  const c = await getContent();
  return <><PageHead title="Refund Policy" intro={`Last updated ${c.refund_date}`} /><section className="band"><div className="wrap"><RichText text={c.refund_body} /></div></section></>;
}
