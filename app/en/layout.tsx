import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/Shell";
import { UI } from "@/lib/content";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: UI.title.en, template: `%s | ${UI.brand.en}` },
  description: UI.description.en,
};
export const viewport: Viewport = { themeColor: "#070706" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="en">{children}</Shell>;
}
