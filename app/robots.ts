import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const site = process.env.SITE_URL || "https://adityavariya.in";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/portal", "/set-password"] }, sitemap: `${site}/sitemap.xml` };
}
