"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { href, samePath, UI, WATCHES, type Locale } from "@/lib/content";
import { Wordmark } from "./Mark";
import { GoLink } from "./Transition";

export function LanguageSwitch({ locale, className }: { locale: Locale; className?: string }) {
  const path = usePathname();
  const base = path.replace(/^\/en(?=\/|$)/, "") || "/";
  return (
    <div className={`lang ${className ?? ""}`} role="group" aria-label={UI.language[locale]}>
      {(["ar", "en"] as const).map((l) => (
        <GoLink key={l} href={href(l, base)} reload hrefLang={l} lang={l} prefetch={false} aria-current={l === locale ? "true" : undefined}>
          {l === "ar" ? "العربية" : "English"}
        </GoLink>
      ))}
    </div>
  );
}

export function Header({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) {
      const t = setTimeout(() => d.close(), 620);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    const on = () => setSolid(scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [path]);

  // Close once the curtain has covered the page.
  const leave = () => setTimeout(() => { dialog.current?.close(); setOpen(false); }, 700);
  const links = [
    ["/", UI.home],
    ["/collection", UI.collection],
    ["/maison", UI.maison],
    ["/appointment", UI.appointment],
  ] as const;

  return (
    <>
      <header className="header" data-solid={solid || undefined}>
        <button className="menu-button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
          <span className="burger" aria-hidden="true" />
          <span className="menu-label">{UI.menu[locale]}</span>
        </button>
        <GoLink href={href(locale, "/")} className="logo" aria-label={UI.brand[locale]}>
          <Wordmark />
        </GoLink>
        <div className="header-end">
          <LanguageSwitch locale={locale} />
          <GoLink href={href(locale, "/collection")} className="header-collection">{UI.collection[locale]}</GoLink>
        </div>
      </header>

      <dialog
        ref={dialog}
        className="menu"
        data-open={open || undefined}
        aria-label={UI.menu[locale]}
        onCancel={(e) => { e.preventDefault(); setOpen(false); }}
        onClick={(e) => { if (e.target === dialog.current) setOpen(false); }}
      >
        <div className="menu-panel">
          <button className="menu-close" onClick={() => setOpen(false)}>
            <span className="cross" aria-hidden="true" />
            {UI.close[locale]}
          </button>
          <nav className="menu-main">
            {links.map(([to, label], i) => (
              <GoLink key={to} href={href(locale, to)} style={{ "--i": i } as React.CSSProperties} aria-current={samePath(path, href(locale, to)) ? "page" : undefined} onClick={samePath(path, href(locale, to)) ? () => setOpen(false) : leave}>
                {label[locale]}
              </GoLink>
            ))}
          </nav>
          <div className="menu-foot">
            <nav className="menu-watches">
              {WATCHES.map((w) => (
                <GoLink key={w.slug} href={href(locale, `/watches/${w.slug}`)} onClick={leave}>{w.name[locale]}</GoLink>
              ))}
            </nav>
            <LanguageSwitch locale={locale} />
          </div>
        </div>
      </dialog>
    </>
  );
}
