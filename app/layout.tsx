import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk";
import "./globals.css";

// Content is edited live and every page carries a fresh security nonce, so nothing is prerendered.
export const dynamic = "force-dynamic";
const site = process.env.SITE_URL || "https://adityavariya.in";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Aditya Variya | Social Media Growth & Digital Marketing Agency", template: "%s | Aditya Variya" },
  description: "Founder-led social media growth and digital marketing for creators and businesses worldwide. YouTube, Instagram and Facebook growth with written targets and clear reports.",
  openGraph: { type: "website", siteName: "Aditya Variya", locale: "en", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Aditya Variya, social media growth agency" }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};
export const viewport: Viewport = { themeColor: "#0a3d2c", colorScheme: "light" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
