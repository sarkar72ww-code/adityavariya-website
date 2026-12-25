import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Nav } from "@/components/client";
import { requireAdmin } from "@/lib/auth";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="app"><aside className="side"><Link className="logo" href="/admin">Admin</Link>
    <Nav className="app-nav" links={[["/admin", "Overview"], ["/admin/bookings", "Bookings"], ["/admin/messages", "Messages"], ["/admin/clients", "Clients"], ["/admin/projects", "Projects"], ["/admin/portfolio", "Portfolio"], ["/admin/services", "Services"], ["/admin/content", "Website content"], ["/admin/settings", "Settings"], ["/", "View website"]]} />
    <form action={logout}><button className="plain">Sign out</button></form></aside><main>{children}</main></div>;
}
