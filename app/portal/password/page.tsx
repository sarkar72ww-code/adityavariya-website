import { PasswordForm } from "@/components/password-form";
import { requireClient } from "@/lib/auth";
export default async function Password() { await requireClient(); return <><h1>Change password</h1><div className="panel"><PasswordForm /></div></>; }
