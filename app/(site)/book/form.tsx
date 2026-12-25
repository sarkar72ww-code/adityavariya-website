import Link from "next/link";
import { ActionForm, ZoneSelect } from "@/components/client";
import { sendBooking } from "@/app/actions/public";
export function BookingForm({ kind, services = [], service }: { kind: "consultation" | "recovery"; services?: string[]; service?: string }) {
  const rec = kind === "recovery";
  return (
    <ActionForm action={sendBooking.bind(null, kind)} submit={rec ? "Send for assessment" : "Request consultation"} replace>
      <div className="row"><label>Your name<input id="name" name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Email<input id="email" name="email" type="email" autoComplete="email" required maxLength={200} /></label></div>
      <div className="row"><label>Country<input id="country" name="country" autoComplete="country-name" required maxLength={80} /></label>
        <label>Your time zone<ZoneSelect /></label></div>
      {rec ? <label>What happened?<select id="service" name="service" required defaultValue=""><option value="" disabled>Choose one</option>{["Facebook account disabled", "Instagram account disabled", "Account suspended", "Account features restricted", "Other"].map((o) => <option key={o}>{o}</option>)}</select></label>
        : <><label>Service<select id="service" name="service" required defaultValue={service && services.includes(service) ? service : ""}><option value="" disabled>Choose one</option>{services.map((s) => <option key={s}>{s}</option>)}<option>Not sure yet</option></select></label>
          <div className="row"><label>Preferred date<input id="preferred_date" name="preferred_date" type="date" required /></label>
            <label>Preferred time (your time zone)<input id="preferred_time" name="preferred_time" type="time" required /></label></div></>}
      <label>Link to your account or website (optional)<input id="link" name="link" type="text" inputMode="url" maxLength={300} placeholder="https://" /></label>
      <label>{rec ? "What did the notice from Meta say?" : "What would you like to achieve?"}<textarea id="message" name="message" rows={5} required maxLength={4000} /></label>
      {rec && <p className="hint">Do not send identity documents, passwords or login codes here. If Meta asks for documents, submit them only through Meta's official platform.</p>}
      <label className="trap" aria-hidden="true">Leave this empty<input name="website_url" tabIndex={-1} autoComplete="off" /></label>
      <label className="check"><input id="agree" type="checkbox" name="agree" required /><span>I agree to my details being used to answer this request, as described in the <Link href="/privacy">Privacy Policy</Link>.{rec && " I understand that recovery is not guaranteed."}</span></label>
    </ActionForm>
  );
}
