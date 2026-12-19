/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { href, MAISON, UI, watchBySlug, WATCHES, type Locale } from "@/lib/content";
import { Footer } from "./Footer";
import { Reveal } from "./Reveal";
import { GoLink } from "./Transition";
import { Viewer } from "./Viewer";

const tone = (t: string, d: string) => ({ "--tone": t, "--deep": d }) as CSSProperties;

export function CollectionPage({ locale }: { locale: Locale }) {
  return (
    <>
      <h1 className="sr-only">{UI.collection[locale]}</h1>
      <ul className="columns">
        {WATCHES.map((w, i) => (
          <li key={w.slug} style={{ ...tone(w.tone, w.deep), "--i": i } as CSSProperties}>
            <GoLink href={href(locale, `/watches/${w.slug}`)}>
              <img src={`/art/watch-${w.slug}.webp`} alt="" width={1200} height={1500} />
              <div className="column-text">
                <h2>{w.name[locale]}</h2>
                <p>{w.line[locale]}</p>
              </div>
            </GoLink>
          </li>
        ))}
      </ul>
      <Footer locale={locale} />
    </>
  );
}

export function WatchPage({ locale, slug }: { locale: Locale; slug: string }) {
  const w = watchBySlug(slug);
  if (!w) notFound();
  const next = WATCHES[(WATCHES.indexOf(w) + 1) % WATCHES.length];
  return (
    <div style={tone(w.tone, w.deep)}>
      <section className="watch-hero">
        <div className="watch-title">
          <h1>{w.name[locale]}</h1>
          <p className="lead">{w.intro[locale]}</p>
          <div className="watch-buy">
            <GoLink className="button" href={href(locale, "/appointment")}>{UI.request[locale]}</GoLink>
            <span>{UI.onRequest[locale]}</span>
          </div>
        </div>
        <Viewer slug={w.slug} label={w.name[locale]} hint={UI.drag[locale]} />
      </section>

      <section className="plate">
        <div className="plate-media"><img src={`/art/detail-${w.slug}.webp`} alt="" loading="lazy" width={1600} height={1600} /></div>
        <Reveal className="plate-text">
          <h2>{w.detail.title[locale]}</h2>
          <p>{w.detail.body[locale]}</p>
        </Reveal>
      </section>

      <section className="facts">
        <Reveal className="facts-story">
          <h2>{w.star.title[locale]}</h2>
          <p>{w.star.body[locale]}</p>
        </Reveal>
        <Reveal>
          <h2 className="sr-only">{UI.specs[locale]}</h2>
          <dl>
            {w.specs.map((s) => (
              <div key={s.label.en}><dt>{s.label[locale]}</dt><dd>{s.value[locale]}</dd></div>
            ))}
          </dl>
        </Reveal>
      </section>

      <GoLink className="next-watch" href={href(locale, `/watches/${next.slug}`)} style={tone(next.tone, next.deep)}>
        <div className="next-media"><img src={`/art/scene-${next.slug}.webp`} alt="" loading="lazy" /></div>
        <span>{UI.nextWatch[locale]}</span>
        <strong>{next.name[locale]}</strong>
      </GoLink>
      <Footer locale={locale} />
    </div>
  );
}

export function MaisonPage({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="maison-hero">
        <div className="maison-media"><img src="/art/scene-case.webp" alt="" fetchPriority="high" /></div>
        <div className="maison-text">
          <h1>{MAISON.title[locale]}</h1>
          <p className="lead">{MAISON.intro[locale]}</p>
        </div>
      </section>
      {MAISON.chapters.map((c) => (
        <section className="plate" key={c.image}>
          <div className="plate-media"><img src={`/art/${c.image}.webp`} alt="" loading="lazy" width={1600} height={1600} /></div>
          <Reveal className="plate-text">
            <h2>{c.title[locale]}</h2>
            <p>{c.body[locale]}</p>
          </Reveal>
        </section>
      ))}
      <section className="stars">
        <ul>
          {WATCHES.map((w) => (
            <li key={w.slug} style={tone(w.tone, w.deep)}>
              <GoLink href={href(locale, `/watches/${w.slug}`)}>
                <span>{w.name[locale]}</span>
                <small>{w.star.title[locale]}</small>
              </GoLink>
            </li>
          ))}
        </ul>
      </section>
      <Footer locale={locale} />
    </>
  );
}
