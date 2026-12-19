import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/Shell";
import { UI } from "@/lib/content";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: UI.title.ar, template: `%s | ${UI.brand.ar}` },
  description: UI.description.ar,
};
export const viewport: Viewport = { themeColor: "#070706" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="ar">{children}</Shell>;
}
