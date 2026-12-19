"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type MouseEvent } from "react";
import { samePath } from "@/lib/content";
import { Lobes, Wordmark } from "./Mark";

// "cover" hides the page, "open" reveals the next one, "idle" is out of the way.
type Phase = "load" | "cover" | "open" | "idle";
const Go = createContext<(href: string, reload?: boolean) => void>(() => {});
export const useGo = () => useContext(Go);

const COVER_MS = 760;

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [phase, setPhase] = useState<Phase>("load");
  const leaving = useRef(false);
  const last = useRef(path);

  // First visit: hold the mark for a beat, then open.
  useEffect(() => {
    const t = setTimeout(() => setPhase("open"), 700);
    // Returning through the browser's back cache must never leave the curtain down.
    const shown = (e: PageTransitionEvent) => { if (e.persisted) { leaving.current = false; setPhase("idle"); } };
    addEventListener("pageshow", shown);
    return () => { clearTimeout(t); removeEventListener("pageshow", shown); };
  }, []);

  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    leaving.current = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    const t = setTimeout(() => setPhase((p) => (p === "cover" ? "open" : p)), 120);
    return () => clearTimeout(t);
  }, [path]);

  const go = useCallback(
    (href: string, reload = false) => {
      if (leaving.current) return;
      if (samePath(href, location.pathname)) return;
      leaving.current = true;
      setPhase("cover");
      setTimeout(() => (reload ? location.assign(href) : router.push(href, { scroll: false })), COVER_MS);
    },
    [router],
  );

  return (
    <Go.Provider value={go}>
      <div className="page" data-phase={phase}>{children}</div>
      <div className="curtain" data-phase={phase} aria-hidden="true" onTransitionEnd={(e) => { if (e.target === e.currentTarget && phase === "open") setPhase("idle"); }}>
        <div className="curtain-mark">
          <Lobes className="curtain-ring" />
          <Wordmark className="curtain-word" />
        </div>
      </div>
      <noscript><style>{".curtain{display:none}"}</style></noscript>
    </Go.Provider>
  );
}

// A link that plays the curtain. New tabs, modified clicks and the keyboard behave as usual.
export function GoLink({ onClick, reload, ...props }: ComponentProps<typeof Link> & { reload?: boolean }) {
  const go = useGo();
  return (
    <Link
      {...props}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(String(props.href), reload);
      }}
    />
  );
}
