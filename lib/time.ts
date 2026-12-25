export const IST = "Asia/Kolkata";

function offsetMinutes(at: Date, zone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(at).map((x) => [x.type, x.value]));
  return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - at.getTime()) / 60000);
}
export function validZone(zone: string) {
  try { new Intl.DateTimeFormat("en", { timeZone: zone }); return !!zone; } catch { return false; }
}
/** "2026-03-01" + "09:30" as read on a clock in `from`, shown as a clock in `to`. */
export function convert(date: string, time: string, from: string, to: string) {
  if (!date || !time || !validZone(from) || !validZone(to)) return "";
  const wall = Date.parse(`${date}T${time}:00Z`);
  if (Number.isNaN(wall)) return "";
  let at = new Date(wall - offsetMinutes(new Date(wall), from) * 60000);
  at = new Date(wall - offsetMinutes(at, from) * 60000);
  return new Intl.DateTimeFormat("en-GB", { timeZone: to, weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(at);
}
export const day = (d: string | Date | null) =>
  d ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: typeof d === "string" ? "UTC" : IST }).format(new Date(d)) : "";
export const stamp = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: IST }).format(d) + " IST";
