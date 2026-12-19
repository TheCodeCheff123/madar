import type { Metadata } from "next";
import { MaisonPage } from "@/components/pages";
import { UI } from "@/lib/content";

export const metadata: Metadata = { title: UI.maison.en, alternates: { languages: { ar: "/maison", en: "/en/maison" } } };

export default function Page() {
  return <MaisonPage locale="en" />;
}
