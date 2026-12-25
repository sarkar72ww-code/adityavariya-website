import { changePassword } from "@/app/actions/auth";
import { ActionForm } from "./client";
export function PasswordForm() {
  return <ActionForm action={changePassword} submit="Change password">
    <label>Current password<input id="current" name="current" type="password" autoComplete="current-password" required /></label>
    <label>New password (12 or more characters)<input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
    <label>Repeat new password<input id="repeat" name="repeat" type="password" autoComplete="new-password" minLength={12} required /></label></ActionForm>;
}
