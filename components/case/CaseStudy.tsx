'use client';

import Image from "next/image";
import { SectionHead } from "@/components/SectionHead";
import { ShotScroller, type Shot } from "@/components/ShotScroller";

/**
 * Shared building blocks for product case studies (/projects/*). Each project
 * keeps its own thin wrappers for copy and analytics; layout lives here so
 * every product page gets the same boxed, home-page-style treatment.
 */

export interface CaseStat {
  label: string;
  value: string;
}

/** Hero: copy on the left, a card with fanned screenshots on the right, stat cards below. */
export function CaseHero({
  icon,
  iconAlt,
  name,
  headingLead,
  headingAccent,
  lede,
  stats,
  shots,
  frame,
  children,
}: {
  icon: string;
  iconAlt: string;
  name: string;
  headingLead: string;
  headingAccent: string;
  lede: string;
  stats: CaseStat[];
  /** Up to three screenshot paths for the visual card. */
  shots: readonly string[];
  frame: { width: number; height: number };
  /** CTA buttons. */
  children?: React.ReactNode;
}) {
  return (
    <section className="cx-hero" data-screen-label={`${name} hero`}>
      <div className="page">
        <div className="cx-hero-grid">
          <div className="cx-hero-copy">
            <div className="cx-hero-id">
              <Image src={icon} alt={iconAlt} width={40} height={40} className="cx-hero-icon" priority />
              <span>{name}</span>
            </div>
            <h1>
              {headingLead}
              <span className="grad">{headingAccent}</span>
            </h1>
            <p className="cx-hero-lede">{lede}</p>
            {children && <div className="cs-cta">{children}</div>}
          </div>

          <div className="lp-card cx-hero-visual" aria-hidden="true">
            {shots.slice(0, 3).map((src, i) => (
              <Image
                key={src}
                src={src}
                alt=""
                width={frame.width}
                height={frame.height}
                sizes="220px"
                className={`cx-hero-shot cx-hero-shot--${i}`}
                priority={i === 0}
              />
            ))}
          </div>
        </div>

        <ul className="cx-stats">
          {stats.map((s) => (
            <li key={s.label} className="lp-card">
              <span className="cx-stat-label">{s.label}</span>
              <span className="cx-stat-value">{s.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "What I own / built" — the lede, team note, each responsibility and the stack as separate cards. */
export function CaseRole({
  id,
  label,
  eyebrow,
  title,
  lede,
  points,
  teamTitle,
  teamText,
  stackTitle,
  stack,
}: {
  id?: string;
  label: string;
  eyebrow: string;
  title: string;
  lede: string;
  points: string[];
  teamTitle: string;
  teamText: string;
  stackTitle: string;
  stack: readonly string[];
}) {
  return (
    <section className="cs-section" id={id} data-screen-label={label}>
      <div className="page">
        <SectionHead eyebrow={eyebrow} title={title} />
        <div className="cx-bento">
          <div className="lp-card cx-span-2 cx-lede-card">
            <p>{lede}</p>
          </div>
          <div className="lp-card cx-team-card">
            <h3 className="cx-card-title">{teamTitle}</h3>
            <p>{teamText}</p>
          </div>
          {points.map((point, i) => (
            <div key={point} className="lp-card cx-point">
              <span className="cx-point-num">{String(i + 1).padStart(2, "0")}</span>
              <p>{point}</p>
            </div>
          ))}
          <div className="lp-card cx-span-3 cx-stack-card">
            <h3 className="cx-card-title">{stackTitle}</h3>
            <div className="lp-tags">
              {stack.map((tool) => (
                <span key={tool}>{tool}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Product showcase: a short framing line, then the full-bleed screenshot strip. */
export function CaseShowcase({
  id,
  label,
  eyebrow,
  title,
  lede,
  shots,
  scroller,
  project,
  frame,
}: {
  id?: string;
  label: string;
  eyebrow: string;
  title: string;
  lede: string;
  shots: Shot[];
  scroller: { label: string; hint: string; prev: string; next: string };
  project?: "secacam" | "yourt";
  frame?: { width: number; height: number };
}) {
  return (
    <section className="cs-section cx-showcase" id={id} data-screen-label={label}>
      <div className="page">
        <SectionHead eyebrow={eyebrow} title={title} />
        <p className="cx-section-lede">{lede}</p>
      </div>
      <ShotScroller
        shots={shots}
        variant="full"
        label={scroller.label}
        hint={scroller.hint}
        prevLabel={scroller.prev}
        nextLabel={scroller.next}
        source="case_study"
        project={project}
        frame={frame}
      />
    </section>
  );
}
