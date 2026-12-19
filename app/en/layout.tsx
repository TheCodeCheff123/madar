import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/Shell";
import { SITE_URL, UI } from "@/lib/content";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: UI.title.en, template: `%s | ${UI.brand.en}` },
  description: UI.description.en,
  openGraph: { type: "website", siteName: UI.brand.en, locale: "en_US", alternateLocale: "ar_AE" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#070706" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="en">{children}</Shell>;
}
