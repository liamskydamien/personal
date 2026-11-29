'use client';

import Link from "next/link";
import posthog from "posthog-js";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale, useProfile } from "@/lib/i18n/LocaleProvider";
import { HomeFooter } from "@/components/home/HomeMain";

export type SubPageBack = "work" | "side";

const BACK_HREF: Record<SubPageBack, string> = {
  work: "/#work",
  side: "/#side",
};

/** Hides the header while scrolling down and brings it back on any scroll up. */
function useHideOnScroll(threshold = 80) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      // ignore jitter from momentum scrolling and iOS bounce
      if (Math.abs(delta) > 4) {
        setHidden(delta > 0 && y > threshold);
        lastY = y;
      }
      setScrolled(y > 8);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);

  return { hidden, scrolled };
}

/**
 * Minimal sticky header for sub-pages: a back link (or the identity) on the
 * left, avatar and email CTA on the right. Slides away on scroll down.
 */
function SubHeader({ back }: Readonly<{ back?: SubPageBack }>) {
  const { t } = useLocale();
  const profile = useProfile();
  const { hidden, scrolled } = useHideOnScroll();

  return (
    <header
      className="lp-subhead"
      data-hidden={hidden || undefined}
      data-scrolled={scrolled || undefined}
    >
      <div className="page lp-subhead-inner">
        {back ? (
          <Link
            href={BACK_HREF[back]}
            className="lp-subhead-back"
            onClick={() => posthog.capture("subpage_back_clicked", { target: back })}
          >
            <ArrowLeft width={16} height={16} aria-hidden />
            <span>{back === "work" ? t.nav.backToWork : t.nav.backToSide}</span>
          </Link>
        ) : (
          <Link href="/" className="lp-subhead-id" onClick={() => posthog.capture("subpage_home_clicked")}>
            <span className="lp-avatar lp-avatar-xs" aria-hidden="true">{profile.initials}</span>
            <span>{profile.name}</span>
          </Link>
        )}
        <div className="lp-subhead-end">
          {back && (
            <Link
              href="/"
              className="lp-subhead-home"
              aria-label={profile.name}
              title={profile.name}
              onClick={() => posthog.capture("subpage_home_clicked")}
            >
              <span className="lp-avatar lp-avatar-xs" aria-hidden="true">{profile.initials}</span>
            </Link>
          )}
          <a
            className="lp-btn"
            href={`mailto:${profile.contact.email}`}
            onClick={() => posthog.capture("contact_email_clicked", { source: "subpage_header" })}
          >
            {t.home.emailCta}
          </a>
        </div>
      </div>
    </header>
  );
}

/**
 * Wraps a sub-page (case studies, imprint, background) in the home page's
 * visual language. `.lp-sub` re-points the Nino tokens site.css is built on
 * (see styles/subpages.css), so the existing section components restyle
 * without changes.
 */
export function SubPage({
  back,
  children,
}: Readonly<{ back?: SubPageBack; children: React.ReactNode }>) {
  return (
    <div className="lp-sub">
      <SubHeader back={back} />
      <div className="lp-sub-body">{children}</div>
      <div className="page">
        <HomeFooter />
      </div>
    </div>
  );
}
