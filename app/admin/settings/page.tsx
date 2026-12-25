import { savePhoto } from "@/app/actions/admin";
import { ActionForm } from "@/components/client";
import { PasswordForm } from "@/components/password-form";
import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { stamp } from "@/lib/time";
export default async function Settings() {
  await requireAdmin();
  const log = await q("SELECT id, action, at FROM audit ORDER BY id DESC LIMIT 30");
  return <><h1>Settings</h1>
    <section className="panel"><h2>Founder photo</h2><img className="thumb" src="/media/founder" alt="Current founder photo" width="96" height="96" /><ActionForm action={savePhoto} submit="Upload photo"><label>New photo (square JPG, PNG or WebP, under 2 MB)<input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required /></label></ActionForm></section>
    <section className="panel"><h2>Your password</h2><PasswordForm /></section>
    <section className="panel"><h2>Recent admin activity</h2><ul className="rows">{log.map((l) => <li key={l.id}><span>{l.action}</span><span>{stamp(l.at)}</span></li>)}</ul></section></>;
}
