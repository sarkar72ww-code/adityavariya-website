import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions/auth";
import { ActionForm } from "@/components/client";
import { currentUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Client login", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  const u = await currentUser();
  if (u) redirect(u.role === "admin" ? "/admin" : "/portal");
  const { set } = await searchParams;
  return <section className="band narrow"><div className="panel"><h1>Client login</h1><p>See your projects, progress and reports.</p>
    {set && <p className="note good">Your password has been set. You can sign in now.</p>}
    <ActionForm action={login} submit="Sign in">
      <label>Email<input id="email" name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input id="password" name="password" type="password" autoComplete="current-password" required /></label>
    </ActionForm>
    <p><Link href="/forgot-password">Forgot your password?</Link></p><p className="hint">Accounts are created by the founder once a project is agreed.</p></div></section>;
}
