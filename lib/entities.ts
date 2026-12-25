import type { Row } from "./db";
// Describes every record type the admin panel manages. Table and column names come only from here.
export type Field = { name: string; label: string; type?: "text" | "email" | "area" | "select" | "date" | "time" | "number" | "check" | "zone" | "ist"; options?: string[]; required?: boolean; max?: number; hint?: string; from?: "clients" | "services" };
export type Entity = { table: string; title: string; one: string; where?: string; fixed?: Row; order: string; fields: Field[]; columns: [string, string][]; check?: (v: Row) => string };

const bookingStatus = ["new", "contacted", "confirmed", "completed", "declined"];
export const PROJECT_STATUS = ["planned", "active", "paused", "completed"];
export const ENTITIES: Record<string, Entity> = {
  bookings: { table: "bookings", title: "Bookings", one: "booking", order: "(status='new') DESC, created_at DESC",
    columns: [["name", "Name"], ["service", "Service"], ["preferred", "Preferred time (IST)"], ["status", "Status"], ["created_at", "Received"]],
    fields: [
      { name: "status", label: "Status", type: "select", options: bookingStatus }, { name: "confirmed_ist", label: "Confirmed time (IST)", type: "ist", hint: "Save this, then use the reply link above to tell the client." },
      { name: "admin_notes", label: "Private notes", type: "area" }, { name: "kind", label: "Type", type: "select", options: ["consultation", "recovery"] },
      { name: "name", label: "Name", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "country", label: "Country" }, { name: "timezone", label: "Client time zone", type: "zone" },
      { name: "service", label: "Service" }, { name: "link", label: "Account link" }, { name: "preferred_date", label: "Preferred date (client's)", type: "date" }, { name: "preferred_time", label: "Preferred time (client's)", type: "time" }, { name: "message", label: "Message", type: "area" }] },
  messages: { table: "messages", title: "Messages", one: "message", order: "(status='new') DESC, created_at DESC",
    columns: [["name", "Name"], ["subject", "Subject"], ["status", "Status"], ["created_at", "Received"]],
    fields: [{ name: "status", label: "Status", type: "select", options: ["new", "replied", "closed"] }, { name: "admin_notes", label: "Private notes", type: "area" }, { name: "name", label: "Name", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "subject", label: "Subject" }, { name: "message", label: "Message", type: "area", required: true }] },
  clients: { table: "users", title: "Clients", one: "client", where: "role='client'", fixed: { role: "client" }, order: "name",
    columns: [["name", "Name"], ["email", "Email"], ["country", "Country"], ["active", "Login allowed"]],
    fields: [{ name: "name", label: "Name", required: true }, { name: "email", label: "Email (used to sign in)", type: "email", required: true }, { name: "company", label: "Company or channel" }, { name: "country", label: "Country" }, { name: "timezone", label: "Time zone", type: "zone" }, { name: "notes", label: "Private notes", type: "area", hint: "Never shown to the client." }, { name: "active", label: "Client can sign in", type: "check" }] },
  projects: { table: "projects", title: "Projects", one: "project", order: "(status='active') DESC, created_at DESC",
    columns: [["title", "Project"], ["client_name", "Client"], ["status", "Status"], ["progress", "Progress"], ["review_date", "90-day review"]],
    fields: [{ name: "client_id", label: "Client", type: "select", from: "clients", required: true }, { name: "title", label: "Project title", required: true }, { name: "service", label: "Service", type: "select", from: "services" }, { name: "status", label: "Status", type: "select", options: PROJECT_STATUS }, { name: "progress", label: "Progress (0 to 100)", type: "number" }, { name: "target", label: "Agreed growth target" }, { name: "start_date", label: "Start date", type: "date" }, { name: "review_date", label: "Review date", type: "date", hint: "Leave empty to set it 90 days after the start date." }, { name: "summary", label: "Summary for the client", type: "area" }],
    check: (v) => (v.progress < 0 || v.progress > 100 ? "Progress must be between 0 and 100." : "") },
  updates: { table: "updates", title: "Reports and updates", one: "report or update", order: "created_at DESC", columns: [],
    fields: [{ name: "kind", label: "Type", type: "select", options: ["update", "report"] }, { name: "title", label: "Title", required: true }, { name: "period", label: "Period covered", hint: "For example: 1 to 31 January 2027" }, { name: "metrics", label: "Figures", type: "area", hint: "One per line, for example: Views: 120,000" }, { name: "body", label: "Details", type: "area", hint: "Start a line with ## for a heading or - for a list." }, { name: "published", label: "Visible to the client", type: "check" }] },
  portfolio: { table: "portfolio", title: "Portfolio", one: "result", order: "sort, id",
    columns: [["title", "Title"], ["metric", "Figure"], ["verified", "Verified"], ["published", "Public"]],
    fields: [{ name: "title", label: "Title", required: true, hint: "Leave out client names unless they agreed to be identified." }, { name: "metric", label: "Headline figure" }, { name: "category", label: "Service or platform" }, { name: "period", label: "Period" }, { name: "summary", label: "Public description", type: "area" }, { name: "evidence_note", label: "Evidence checked (private)", type: "area", hint: "What you checked, when, and where the screenshots are kept." }, { name: "verified", label: "I have verified this result against platform analytics", type: "check" }, { name: "published", label: "Show on the public website", type: "check" }, { name: "sort", label: "Order", type: "number" }],
    check: (v) => (v.published && !(v.verified && v.evidence_note) ? "Record the evidence and tick verified before publishing this result." : "") },
  services: { table: "services", title: "Services", one: "service", order: "sort, id",
    columns: [["title", "Title"], ["summary", "Summary"], ["published", "Public"], ["sort", "Order"]],
    fields: [{ name: "title", label: "Title", required: true }, { name: "slug", label: "Web address name", required: true, hint: "Lowercase letters, numbers and hyphens." }, { name: "summary", label: "Summary", type: "area" }, { name: "points", label: "What is included, one per line", type: "area" }, { name: "sort", label: "Order", type: "number" }, { name: "published", label: "Show on the public website", type: "check" }],
    check: (v) => (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.slug) ? "" : "Use only lowercase letters, numbers and hyphens in the web address name.") },
};
export const getEntity = (key: string) => (Object.hasOwn(ENTITIES, key) ? ENTITIES[key] : undefined);
