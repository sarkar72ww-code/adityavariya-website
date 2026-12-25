import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Nav } from "@/components/client";
import { requireClient } from "@/lib/auth";
export const metadata: Metadata = { title: "Client area", robots: { index: false, follow: false } };
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  await requireClient();
  return <div className="app"><aside className="side"><Link className="logo" href="/portal">Client area</Link><Nav className="app-nav" links={[["/portal", "My projects"], ["/portal/password", "Password"], ["/contact", "Contact the founder"]]} /><form action={logout}><button className="plain">Sign out</button></form></aside><main>{children}</main></div>;
}
