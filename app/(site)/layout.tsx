import Link from "next/link";
import { Nav } from "@/components/client";
import { getContent } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top"><div className="wrap">
        <Link className="logo" href="/"><img src="/icon.svg" alt="" width="30" height="30" />Aditya Variya</Link>
        <Nav className="site-nav" links={[["/services", "Services"], ["/results", "Results"], ["/account-recovery", "Account recovery"], ["/about", "About"], ["/contact", "Contact"], ["/login", "Client login"], ["/book", "Book a consultation"]]} />
      </div></header>
      <main id="main">{children}</main>
      <footer className="foot band"><div className="wrap">
        <div><Link className="logo" href="/">Aditya Variya</Link><p>{c.footer}</p><p>{c.hours}</p>{c.email && <p><a href={`mailto:${c.email}`}>{c.email}</a></p>}</div>
        <nav aria-label="Agency"><h2>Agency</h2><Link href="/about">About us</Link><Link href="/services">Our services</Link><Link href="/results">Growth results</Link><Link href="/account-recovery">Account recovery</Link></nav>
        <nav aria-label="Clients"><h2>Clients</h2><Link href="/book">Consultation and booking</Link><Link href="/login">Client login</Link><Link href="/contact">Contact us</Link></nav>
        <nav aria-label="Policies"><h2>Policies</h2><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms and Conditions</Link><Link href="/refund-policy">Refund Policy</Link></nav>
        <p className="legal">© {new Date().getFullYear()} Aditya Variya. An independent agency, not affiliated with Meta, YouTube or Google.</p>
      </div></footer>
    </>
  );
}
