import type { ReactNode } from "react";

/** Plain text with "## " headings and "- " lists. Never renders HTML. */
export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let para: string[] = [], list: string[] = [];
  const flush = () => {
    if (para.length) out.push(<p key={out.length}>{para.join(" ")}</p>);
    if (list.length) out.push(<ul key={out.length}>{list.map((l, i) => <li key={i}>{l}</li>)}</ul>);
    para = []; list = [];
  };
  for (const raw of text.split("\n")) {
    const l = raw.trim();
    if (!l) flush();
    else if (l.startsWith("## ")) { flush(); out.push(<h2 key={out.length}>{l.slice(3)}</h2>); }
    else if (l.startsWith("- ")) { if (para.length) flush(); list.push(l.slice(2)); }
    else { if (list.length) flush(); para.push(l); }
  }
  flush();
  return <div className="prose">{out}</div>;
}
export const lines = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean);
export function pairs(t: string): [string, string][] {
  return lines(t).map((l) => { const i = l.indexOf(":"); return i < 0 ? [l, ""] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
}
export const label = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)).replaceAll("_", " ");
export function Status({ value }: { value: string }) { return <span className={`status s-${value}`}>{label(value)}</span>; }
export function Progress({ value }: { value: number }) {
  return <div className="progress"><progress max={100} value={value} aria-label="Project progress" /><b>{value}%</b></div>;
}
export function PageHead({ title, intro }: { title: string; intro?: string }) {
  return <header className="band page-head"><div className="wrap"><h1>{title}</h1>{intro && <p className="lead">{intro}</p>}</div></header>;
}
