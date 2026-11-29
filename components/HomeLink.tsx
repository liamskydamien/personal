'use client';

import Link from "next/link";
import { useEffect, useRef } from "react";

const STORAGE_KEY = "home-scroll-y";

function readSaved(): number | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const y = raw == null ? NaN : Number(raw);
    return Number.isFinite(y) ? y : null;
  } catch {
    return null;
  }
}

function writeSaved(y: number) {
  try {
    sessionStorage.setItem(STORAGE_KEY, String(Math.round(y)));
  } catch {
    // storage unavailable (private mode etc.): fall back to landing at the top
  }
}

function clearSaved() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Mounted on the home page. Remembers the scroll position when the user
 * navigates away (client-side) and restores it when they come back, whether
 * via a {@link HomeLink} or the browser's back button.
 */
export function HomeScrollMemory() {
  const lastY = useRef(0);

  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    const saved = readSaved();
    clearSaved();

    if (saved != null && saved > 0) {
      // Content below the fold (globe, images) may still be settling, so retry
      // for a few frames until the page is tall enough to reach the target.
      let attempts = 0;
      const restore = () => {
        if (cancelled) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: Math.min(saved, max), behavior: "instant" });
        if (max < saved && attempts++ < 30) raf = requestAnimationFrame(restore);
      };
      restore();
    }

    lastY.current = window.scrollY;
    const onScroll = () => {
      lastY.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      writeSaved(lastY.current);
    };
  }, []);

  return null;
}

/**
 * Link back to the home page that lands on the previous scroll position
 * (restored by {@link HomeScrollMemory}) instead of the top or an anchor.
 */
export function HomeLink(props: Omit<React.ComponentProps<typeof Link>, "href" | "scroll">) {
  return <Link {...props} href="/" scroll={false} />;
}
