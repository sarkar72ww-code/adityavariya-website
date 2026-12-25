import { one } from "@/lib/db";
export async function GET(req: Request) {
  const m = await one("SELECT mime, data FROM media WHERE key='founder'");
  if (!m) return Response.redirect(new URL("/founder.jpg", process.env.SITE_URL || req.url), 302);
  return new Response(new Uint8Array(m.data), { headers: { "Content-Type": m.mime, "Cache-Control": "public, max-age=300" } });
}
