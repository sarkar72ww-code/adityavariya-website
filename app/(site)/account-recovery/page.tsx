import type { Metadata } from "next";
import { PageHead, RichText } from "@/components/ui";
import { getContent } from "@/lib/content";
import { BookingForm } from "../book/form";
export const metadata: Metadata = { title: "Facebook and Instagram account recovery assistance", description: "Guidance with official Meta appeals for disabled, suspended or restricted Facebook and Instagram accounts. No recovery guarantee.", alternates: { canonical: "/account-recovery" } };
export default async function Recovery() {
  const c = await getContent();
  return <><PageHead title={c.recovery_title} intro={c.recovery_intro} /><section className="band"><div className="wrap two">
    <div><div className="callout"><h2>Please read first</h2><p>{c.recovery_notice}</p></div><RichText text={c.recovery_body} /></div>
    <div className="panel"><h2>Ask for an assessment</h2><BookingForm kind="recovery" /></div>
  </div></section></>;
}
