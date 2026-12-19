import { href, UI, WATCHES, type Locale } from "@/lib/content";
import { LanguageSwitch } from "./Header";
import { Wordmark } from "./Mark";
import { GoLink } from "./Transition";

export function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="footer">
      <div className="footer-top">
        <Wordmark className="footer-word" />
        <p>{UI.cities[locale]}</p>
        <GoLink href={href(locale, "/appointment")} className="button">{UI.appointment[locale]}</GoLink>
      </div>
      <nav className="footer-links">
        {WATCHES.map((w) => (
          <GoLink key={w.slug} href={href(locale, `/watches/${w.slug}`)}>{w.name[locale]}</GoLink>
        ))}
        <GoLink href={href(locale, "/collection")}>{UI.collection[locale]}</GoLink>
        <GoLink href={href(locale, "/maison")}>{UI.maison[locale]}</GoLink>
      </nav>
      <div className="footer-base">
        <span>{UI.rights[locale]}</span>
        <LanguageSwitch locale={locale} />
      </div>
    </footer>
  );
}
