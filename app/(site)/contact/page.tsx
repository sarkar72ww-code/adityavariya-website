import type { Metadata } from "next";
import Link from "next/link";
import { sendMessage } from "@/app/actions/public";
import { ActionForm } from "@/components/client";
import { PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { title: "Contact us", description: "Send a question directly to Aditya Variya. Enquiries welcome from any country.", alternates: { canonical: "/contact" } };
export default async function Contact() {
  const c = await getContent(), wa = c.whatsapp.replace(/\D/g, "");
  return <><PageHead title={c.contact_title} intro={c.contact_intro} /><section className="band"><div className="wrap two">
    <div className="panel"><ActionForm action={sendMessage} submit="Send message" replace>
      <div className="row"><label>Your name<input id="name" name="name" autoComplete="name" required maxLength={100} /></label><label>Email<input id="email" name="email" type="email" autoComplete="email" required maxLength={200} /></label></div>
      <label>Subject<input id="subject" name="subject" required maxLength={150} /></label>
      <label>Message<textarea id="message" name="message" rows={6} required maxLength={4000} /></label>
      <p className="hint">Please do not include passwords, payment details or identity documents.</p>
      <label className="trap" aria-hidden="true">Leave this empty<input name="website_url" tabIndex={-1} autoComplete="off" /></label>
      <label className="check"><input id="agree" type="checkbox" name="agree" required /><span>I agree to my details being used to answer this message, as described in the <Link href="/privacy">Privacy Policy</Link>.</span></label>
    </ActionForm></div>
    <aside className="prose">{(c.email || wa) && <><h2>Direct contact</h2>{c.email && <p><a href={`mailto:${c.email}`}>{c.email}</a></p>}{wa && <p><a href={`https://wa.me/${wa}`} rel="noopener">WhatsApp {c.whatsapp}</a></p>}</>}
      <h2>Time zone</h2><p>{c.hours}</p><h2>Ready to talk?</h2><p><Link href="/book">Book a consultation</Link> and choose a time that suits you.</p><h2>Existing clients</h2><p>Your reports are in the <Link href="/login">client area</Link>.</p></aside>
  </div></section></>;
}
