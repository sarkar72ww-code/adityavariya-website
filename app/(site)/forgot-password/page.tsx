import type { Metadata } from "next";
import { requestReset } from "@/app/actions/auth";
import { ActionForm } from "@/components/client";
export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };
export default function Forgot() {
  return <section className="band narrow"><div className="panel"><h1>Reset your password</h1><p>The founder handles resets personally. If your email matches a client account, you will be sent a private, single-use link.</p>
    <ActionForm action={requestReset} submit="Request a reset" replace><label>Email<input id="email" name="email" type="email" autoComplete="username" required /></label></ActionForm></div></section>;
}
