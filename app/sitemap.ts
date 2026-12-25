import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.SITE_URL || "https://adityavariya.in";
  return ["", "/about", "/services", "/results", "/account-recovery", "/book", "/contact", "/privacy", "/terms", "/refund-policy"].map((p) => ({ url: site + p }));
}
