import { one } from "@/lib/db";
export async function GET() {
  const m = await one("SELECT mime, data FROM media WHERE key='founder'");
  if (!m) return new Response(null, { status: 302, headers: { Location: "/founder.jpg" } });
  return new Response(new Uint8Array(m.data), { headers: { "Content-Type": m.mime, "Cache-Control": "public, max-age=300" } });
}
