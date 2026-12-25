"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";

export type FormState = { error?: string; ok?: string; link?: string };
type Action = (prev: FormState, data: FormData) => Promise<FormState>;

/** Keeps what was typed when there is an error, and still works without JavaScript. */
export function ActionForm({ action, children, submit, replace, className }: {
  action: Action; children?: ReactNode; submit: string; replace?: boolean; className?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  const note = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.error || state.ok) note.current?.focus(); }, [state]);
  const message = (
    <div ref={note} tabIndex={-1} role={state.error ? "alert" : "status"} className={state.error ? "note bad" : state.ok ? "note good" : ""}>
      {state.error || state.ok}{state.link && <CopyLink url={state.link} />}
    </div>
  );
  if (replace && state.ok) return message;
  return (
    <form className={className ?? "form"} action={run}
      onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); startTransition(() => run(d)); }}>
      {children}
      {message}
      <button className="btn" disabled={pending}>{pending ? "Please wait…" : submit}</button>
    </form>
  );
}
function CopyLink({ url }: { url: string }) {
  const [done, set] = useState(false);
  return <span className="copy"><input id="access-link" aria-label="Private link" readOnly value={url} onFocus={(e) => e.target.select()} />
    <button type="button" className="btn small" onClick={() => navigator.clipboard.writeText(url).then(() => set(true))}>{done ? "Copied" : "Copy link"}</button></span>;
}
export function ConfirmButton({ action, ask, children }: { action: () => Promise<void>; ask: string; children: ReactNode }) {
  return <form action={action} onSubmit={(e) => { if (!confirm(ask)) e.preventDefault(); }}><button className="btn danger small">{children}</button></form>;
}
/** Time zone list with the visitor's own zone preselected. */
export function ZoneSelect({ value = "", name = "timezone" }: { value?: string; name?: string }) {
  const [zones, set] = useState<string[]>(value ? [value] : ["UTC"]);
  const [zone, pick] = useState(value || "UTC");
  useEffect(() => {
    const own = value || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    set([...new Set([own, "UTC", ...Intl.supportedValuesOf("timeZone")])].sort());
    pick(own);
  }, [value]);
  return <select id={name} name={name} value={zone} onChange={(e) => pick(e.target.value)}>{zones.map((z) => <option key={z} value={z}>{z.replaceAll("_", " ")}</option>)}</select>;
}
export function Nav({ links, className }: { links: [string, string][]; className: string }) {
  const path = usePathname();
  const [open, set] = useState(false);
  useEffect(() => set(false), [path]);
  const on = (h: string) => path === h || (h !== "/admin" && h !== "/portal" && path.startsWith(h + "/"));
  return (
    <nav className={`${className}${open ? " open" : ""}`} aria-label="Main">
      <button type="button" className="menu" aria-expanded={open} onClick={() => set(!open)}>{open ? "Close" : "Menu"}</button>
      <ul>{links.map(([h, t]) => <li key={h}><Link href={h} aria-current={on(h) ? "page" : undefined}>{t}</Link></li>)}</ul>
    </nav>
  );
}
