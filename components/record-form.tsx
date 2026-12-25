import { saveRecord } from "@/app/actions/admin";
import { ActionForm, ZoneSelect } from "@/components/client";
import { label } from "@/components/ui";
import { q, type Row } from "@/lib/db";
import { getEntity } from "@/lib/entities";

export async function RecordForm({ entity, row, id = null, parent = null }: { entity: string; row: Row; id?: number | null; parent?: number | null }) {
  const e = getEntity(entity)!;
  const has = (f: string) => e.fields.some((x) => x.from === f);
  const clients = has("clients") ? await q("SELECT id, name, email FROM users WHERE role='client' ORDER BY name") : [];
  const services = has("services") ? await q("SELECT title FROM services ORDER BY sort, id") : [];
  return (
    <ActionForm action={saveRecord.bind(null, entity, id, parent)} submit="Save" className="form grid">
      {e.fields.map((f) => {
        const v = row[f.name] ?? "", p = { id: f.name, name: f.name, required: f.required };
        const hint = f.hint && <small>{f.hint}</small>;
        if (f.type === "check") return <label key={f.name} className="check wide"><input {...p} type="checkbox" defaultChecked={!!v} /><span>{f.label}</span></label>;
        const opts: [string, string][] = f.from === "clients" ? clients.map((c) => [String(c.id), `${c.name} (${c.email})`]) : f.from === "services" ? [...new Set([...services.map((s) => s.title), ...(v ? [v] : [])])].map((s) => [s, s]) : (f.options ?? []).map((o) => [o, label(o)]);
        return <label key={f.name} className={f.type === "area" ? "wide" : ""}>{f.label}{hint}
          {f.type === "area" ? <textarea {...p} rows={5} defaultValue={v} />
            : f.type === "select" ? <select {...p} defaultValue={String(v)}>{!f.options && <option value="">Choose</option>}{opts.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
            : f.type === "zone" ? <ZoneSelect name={f.name} value={v} />
            : <input {...p} type={f.type === "ist" ? "datetime-local" : f.type ?? "text"} defaultValue={v} maxLength={f.type ? undefined : 300} />}
        </label>;
      })}
    </ActionForm>
  );
}
