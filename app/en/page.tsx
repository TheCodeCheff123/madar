import type { Metadata } from "next";
import { Scenes } from "@/components/Scenes";

export const metadata: Metadata = { alternates: { languages: { ar: "/", en: "/en" } } };

export default function Page() {
  return <Scenes locale="en" />;
}
