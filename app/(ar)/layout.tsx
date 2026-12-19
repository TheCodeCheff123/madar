import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/Shell";
import { SITE_URL, UI } from "@/lib/content";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: UI.title.ar, template: `%s | ${UI.brand.ar}` },
  description: UI.description.ar,
  openGraph: { type: "website", siteName: UI.brand.ar, locale: "ar_AE", alternateLocale: "en_US" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#070706" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="ar">{children}</Shell>;
}
