"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { href, SCENES, UI, type Locale } from "@/lib/content";
import { Footer } from "./Footer";
import { Lobes } from "./Mark";
import { GoLink } from "./Transition";

const MOVE_MS = 1150;
const HOLD_MS = 9000;
const LAST = SCENES.length; // the footer is the final scene

export function Scenes({ locale }: { locale: Locale }) {
  const [{ now, was }, setAt] = useState({ now: 0, was: -1 });
  const [paused, setPaused] = useState(false);
  const [calm, setCalm] = useState(false);
  const [hidden, setHidden] = useState(false);
  const busy = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const films = useRef<(HTMLVideoElement | null)[]>([]);

  const to = useCallback((next: number) => {
    const t = performance.now();
    if (t < busy.current) return;
    setAt((p) => {
      const n = Math.max(0, Math.min(LAST, next));
      if (n === p.now) return p;
      busy.current = t + MOVE_MS;
      return { now: n, was: p.now };
    });
  }, []);
  const current = useRef(now);
  useEffect(() => { current.current = now; }, [now]);

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setCalm(m.matches);
    const vis = () => setHidden(document.hidden);
    on();
    m.addEventListener("change", on);
    document.addEventListener("visibilitychange", vis);
    document.documentElement.classList.add("locked");
    return () => { m.removeEventListener("change", on); document.removeEventListener("visibilitychange", vis); document.documentElement.classList.remove("locked"); };
  }, []);

  // One wheel gesture moves one scene. Trackpad inertia keeps firing with shrinking deltas, so only a
  // fresh push (a pause, or a delta that grows again) counts.
  useEffect(() => {
    const el = root.current!;
    let lastTime = 0, lastDelta = 0, touch = 0;
    const footerScrolls = (dir: number) => {
      if (current.current !== LAST) return false;
      const f = el.querySelector<HTMLElement>(".scene-footer .scene-bg")!;
      return dir < 0 ? f.scrollTop > 1 : f.scrollTop + f.clientHeight < f.scrollHeight - 1;
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const dir = Math.sign(e.deltaY);
      if (!dir || footerScrolls(dir)) return;
      e.preventDefault();
      const d = Math.abs(e.deltaY), fresh = e.timeStamp - lastTime > 140 || d > lastDelta * 1.6 + 4;
      lastTime = e.timeStamp; lastDelta = d;
      if (fresh && d > 3) to(current.current + dir);
    };
    const start = (e: TouchEvent) => { touch = e.touches[0].clientY; };
    const move = (e: TouchEvent) => { if (e.touches.length === 1 && !footerScrolls(touch - e.touches[0].clientY)) e.preventDefault(); };
    const end = (e: TouchEvent) => {
      const d = touch - e.changedTouches[0].clientY;
      if (Math.abs(d) > 45 && !footerScrolls(d)) to(current.current + Math.sign(d));
    };
    const key = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]") || e.metaKey || e.ctrlKey || e.altKey) return;
      const control = (e.target as HTMLElement).closest("a, button");
      const step = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] ?? (e.key === " " && !control ? (e.shiftKey ? -1 : 1) : 0);
      if (step) { e.preventDefault(); to(current.current + step); }
      else if (e.key === "Home") to(0);
      else if (e.key === "End") to(LAST);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    addEventListener("keydown", key);
    return () => {
      el.removeEventListener("wheel", wheel); el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move); el.removeEventListener("touchend", end); removeEventListener("keydown", key);
    };
  }, [to]);

  // Films: play the visible one, keep the outgoing one running until it has left, warm up the next.
  useEffect(() => {
    const still = paused || calm || hidden;
    films.current.forEach((v, i) => {
      if (!v) return;
      if (i === now && !still) { v.preload = "auto"; v.play().catch(() => {}); }
      else if (i === was && !still) return;
      else v.pause();
    });
    const t = setTimeout(() => {
      films.current.forEach((v, i) => { if (v && i !== now) v.pause(); });
      const next = films.current[now + 1];
      if (next && !calm) next.preload = "auto";
    }, MOVE_MS + 50);
    return () => clearTimeout(t);
  }, [now, was, paused, calm, hidden]);

  const auto = !paused && !calm && !hidden && now < LAST - 1;
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => { if (!document.querySelector("dialog[open]")) to(now + 1); }, HOLD_MS);
    return () => clearTimeout(t);
  }, [auto, now, to]);

  const state = (i: number) => (i === now ? "on" : i < now ? "before" : "after");
  const moving = (i: number) => i === now || i === was;

  return (
    <div className="scenes" ref={root}>
      {SCENES.map((s, i) => (
        <section key={s.id} className="scene" data-state={state(i)} data-moving={moving(i) || undefined} inert={i !== now} style={{ "--tone": s.tone } as React.CSSProperties}>
          <div className="scene-bg">
            <div className="scene-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/art/${s.media}.webp`} alt="" fetchPriority={i === 0 ? "high" : "low"} />
              <video ref={(v) => { films.current[i] = v; }} src={`/art/${s.media}.mp4`} muted loop playsInline preload="none" aria-hidden="true" onPlaying={(e) => e.currentTarget.classList.add("ready")} />
            </div>
            <span className="scene-shade" />
          </div>
          <GoLink href={href(locale, s.path)} className="scene-text">
            {i === 0 ? <h1>{s.title[locale]}</h1> : <h2>{s.title[locale]}</h2>}
            <p>{s.line[locale]}</p>
          </GoLink>
        </section>
      ))}
      <section className="scene scene-footer" data-state={state(LAST)} data-moving={moving(LAST) || undefined} inert={now !== LAST}>
        <div className="scene-bg"><div className="scene-media"><Footer locale={locale} /></div></div>
      </section>

      <div className="scene-controls" data-gone={now === LAST || undefined} inert={now === LAST}>
        <button className="scene-next" onClick={() => to(now + 1)} aria-label={UI.next[locale]}>
          <span key={now} className="ring" data-auto={auto || undefined} style={{ "--hold": `${HOLD_MS}ms` } as React.CSSProperties}><Lobes track /></span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
        </button>
        {!calm && (
          <button className="scene-pause" onClick={() => setPaused((p) => !p)} aria-label={(paused ? UI.play : UI.pause)[locale]}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paused ? "M9 7v10l8-5z" : "M9 7v10M15 7v10"} /></svg>
          </button>
        )}
      </div>

      <nav className="scene-index" aria-label={UI.scenes[locale]} data-gone={now === LAST || undefined}>
        {SCENES.map((s, i) => (
          <button key={s.id} onClick={() => to(i)} aria-label={s.title[locale]} aria-current={i === now ? "true" : undefined} />
        ))}
      </nav>
    </div>
  );
}
