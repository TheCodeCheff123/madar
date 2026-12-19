import type { Metadata } from "next";
import { CollectionPage } from "@/components/pages";
import { UI } from "@/lib/content";

export const metadata: Metadata = { title: UI.collection.ar, alternates: { languages: { ar: "/collection", en: "/en/collection" } } };

export default function Page() {
  return <CollectionPage locale="ar" />;
}
