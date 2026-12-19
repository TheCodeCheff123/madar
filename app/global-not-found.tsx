import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { GoLink } from "@/components/Transition";
import { href, UI } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = { title: `${UI.notFound.ar} | ${UI.brand.ar}` };

// One page serves every unknown address, so it speaks both languages.
export default function NotFound() {
  return (
    <Shell locale="ar">
      <section className="missing">
        <h1>{UI.notFound.ar}</h1>
        <p className="lead">{UI.notFoundBody.ar}</p>
        <p className="lead" lang="en" dir="ltr">{UI.notFoundBody.en}</p>
        <GoLink className="button" href={href("ar", "/")}>{UI.backHome.ar}</GoLink>
      </section>
    </Shell>
  );
}
