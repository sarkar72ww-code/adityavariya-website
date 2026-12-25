import type { Metadata } from "next";
import Link from "next/link";
import { setPassword } from "@/app/actions/auth";
import { ActionForm } from "@/components/client";
import { digest } from "@/lib/auth";
import { one } from "@/lib/db";
export const metadata: Metadata = { title: "Set your password", robots: { index: false }, referrer: "no-referrer" };
export default async function SetPassword({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const ok = typeof token === "string" && await one("SELECT 1 FROM access_links WHERE token_hash=$1 AND expires_at > now()", [digest(token)]);
  return <section className="band narrow"><div className="panel">{ok ? <><h1>Set your password</h1><ActionForm action={setPassword.bind(null, token)} submit="Save password">
    <label>New password<input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required /></label><p className="hint">At least 12 characters. A few unrelated words work well.</p>
    <label>Repeat password<input id="repeat" name="repeat" type="password" autoComplete="new-password" minLength={12} required /></label></ActionForm></>
    : <><h1>This link has expired</h1><p>Links work once and last 48 hours. Please ask for a new one.</p><Link className="btn" href="/forgot-password">Request a new link</Link></>}</div></section>;
}
