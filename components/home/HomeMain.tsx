'use client';

import Image from "next/image";
import Link from "next/link";
import posthog from "posthog-js";
import { ArrowUpRight } from "lucide-react";
import { useLocale, useProfile } from "@/lib/i18n/LocaleProvider";
import { LanguageSelector } from "@/components/sections/Footer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useConsent } from "@/components/consent/ConsentProvider";
import type { WorkItem } from "@/lib/profile";
import {
  SECACAM_APP_ICON,
  SECACAM_CASE_STUDY_PATH,
  SECACAM_SHOTS,
} from "@/lib/secacam/content";
import {
  YOURT_APP_ICON,
  YOURT_CASE_STUDY_PATH,
  YOURT_SHOTS,
} from "@/lib/yourt/content";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { SocialLinks } from "./HomeSidebar";
import { TravelGlobe } from "./TravelGlobe";

const CURRENT_YEAR = 2026;
const AXIS_START = 2018;

function SectionTitle({ title, aside }: { title: string; aside?: React.ReactNode }) {
  return (
    <div className="lp-section-head">
      <h2>{title}</h2>
      {aside !== undefined && <span>{aside}</span>}
    </div>
  );
}

/** "2021 — 2023", "2024 — Now", "2018" → [start, end] in years. */
function parseRange(date: string): [number, number] {
  const years = date.match(/\d{4}/g)?.map(Number) ?? [CURRENT_YEAR];
  const start = years[0];
  const end = years.length > 1 ? years[1] : /—|-/.test(date) ? CURRENT_YEAR : start;
  return [start, end];
}

/** Which legend group a role belongs to; drives the bar's fill. */
type Employer = "zeiss" | "valyra" | "zdh" | "freelance" | "other";

function employerOf(w: WorkItem): Employer {
  if (/valyra/i.test(w.company)) return "valyra";
  if (/zeiss/i.test(w.company)) return "zeiss";
  if (/zdh/i.test(w.company)) return "zdh";
  if (/freelance|freiberuflich|self-employed|selbstst/i.test(w.company)) return "freelance";
  return "other";
}

/** Career timeline — the analogue of a revenue chart: one bar per role. */
function CareerChart({ work }: { work: WorkItem[] }) {
  const { t } = useLocale();
  const span = CURRENT_YEAR + 1 - AXIS_START;
  const years = Array.from({ length: span }, (_, i) => AXIS_START + i);
  const rows = [...work].reverse();

  return (
    <div className="lp-card lp-chart">
      <div className="lp-chart-head">
        <div>
          <span className="lp-chart-big">{t.home.chartHeadline}</span>{" "}
          <span className="lp-muted">{t.home.chartSuffix}</span>
        </div>
        <span className="lp-pill lp-pill-outline">{t.home.chartPill}</span>
      </div>

      <ul className="lp-gantt">
        {rows.map((w) => {
          const [start, end] = parseRange(w.date);
          const left = ((start - AXIS_START) / span) * 100;
          const width = ((end + 1 - start) / span) * 100;
          const employer = employerOf(w);
          return (
            <li className="lp-gantt-row" key={w.title}>
              <div className="lp-gantt-label" title={`${w.title} · ${w.company}`}>
                <span className="lp-gantt-company">{w.company}</span>
                <span className="lp-gantt-date">{w.date}</span>
              </div>
              <div className="lp-gantt-track">
                <div
                  className={`lp-gantt-bar lp-emp-${employer}` + (w.current ? " lp-gantt-current" : "")}
                  style={{ left: `${left}%`, width: `${width}%` }}
                >
                  <span>{w.title}</span>
                </div>
              </div>
            </li>
          );
        })}
        <li className="lp-gantt-row lp-gantt-axis" aria-hidden="true">
          <div />
          <div className="lp-gantt-years">
            {years.map((y) => (
              <span key={y}>{`'${String(y).slice(2)}`}</span>
            ))}
          </div>
        </li>
      </ul>

      <div className="lp-legend">
        <span><i className="lp-swatch lp-emp-valyra" /> {t.home.legendValyra}</span>
        <span><i className="lp-swatch lp-emp-zeiss" /> {t.home.legendZeiss}</span>
        <span><i className="lp-swatch lp-emp-zdh" /> {t.home.legendZdh}</span>
        <span><i className="lp-swatch lp-emp-freelance" /> {t.home.legendFreelance}</span>
        <span><i className="lp-swatch lp-emp-other" /> {t.home.legendOther}</span>
      </div>
    </div>
  );
}

function FlagshipCard({
  href,
  icon,
  iconAlt,
  title,
  pill,
  line,
  shots,
  id,
}: {
  href: string;
  icon: string;
  iconAlt: string;
  title: string;
  pill: string;
  line: string;
  shots: readonly { id: string; src: string }[];
  id: string;
}) {
  return (
    <article className="lp-card lp-card-link lp-flagship">
      <div className="lp-card-head">
        <Image className="lp-logo lp-logo-img" src={icon} alt={iconAlt} width={56} height={56} />
        <h3>
          <Link
            href={href}
            className="lp-stretched"
            onClick={() => posthog.capture("home_flagship_clicked", { project: id })}
          >
            {title}
          </Link>
        </h3>
        <span className="lp-pill">{pill}</span>
      </div>
      <p className="lp-muted">{line}</p>
      <div className="lp-shots" aria-hidden="true">
        {shots.slice(0, 3).map((s) => (
          <Image key={s.id} src={s.src} alt="" width={240} height={480} />
        ))}
      </div>
    </article>
  );
}

export function HomeMain() {
  const { t } = useLocale();
  const profile = useProfile();
  const projects = profile.projects.filter((p) => !p.isStat);

  return (
    <main className="lp-main">
     {/*  <CareerChart work={profile.work} /> */}

      <section>
        <SectionTitle title={t.home.flagship} aside={2} />
        <div className="lp-grid-2 lp-rail">
          <FlagshipCard
            id="secacam"
            href={SECACAM_CASE_STUDY_PATH}
            icon={SECACAM_APP_ICON}
            iconAlt={t.secacam.appIconAlt}
            title={t.secacam.showcase.title}
            pill={t.home.secacamPill}
            line={t.home.secacamLine}
            shots={SECACAM_SHOTS}
          />
          <FlagshipCard
            id="yourt"
            href={YOURT_CASE_STUDY_PATH}
            icon={YOURT_APP_ICON}
            iconAlt={t.yourt.appIconAlt}
            title={t.yourt.showcase.title}
            pill={t.home.yourtPill}
            line={t.home.yourtLine}
            shots={YOURT_SHOTS}
          />
        </div>
      </section>

      <section id="work">
        <SectionTitle title={t.home.work} aside={projects.length} />
        <div className="lp-grid-2 lp-rail">
          {projects.map((p) => (
            <article key={p.title} className={"lp-card" + (p.isMystery ? " lp-mystery" : "")}>
              <div className="lp-card-head">
                <span className="lp-logo" aria-hidden="true">{p.isMystery ? "?" : p.icon}</span>
                <h3>{p.title}</h3>
                <span className="lp-pill">{p.isMystery ? t.home.comingSoon : p.eyebrow}</span>
              </div>
              <div className="lp-role">{p.role}</div>
              <p className="lp-muted">{p.description}</p>
              {p.tags && (
                <div className="lp-tags">
                  {p.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section id="side">
        <SectionTitle title={t.home.side} aside={profile.sideProjects.length} />
        <ul className="lp-compact">
          {profile.sideProjects.map((s) => (
            <li key={s.title} className={s.isMystery ? "lp-mystery" : undefined}>
              <span className="lp-logo lp-logo-sm" aria-hidden="true">{s.isMystery ? "?" : s.icon}</span>
              <div>
                <h3>
                  {s.link ? (
                    <a
                      href={s.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => posthog.capture("side_project_link_clicked", { title: s.title, href: s.link!.href })}
                    >
                      {s.title}
                    </a>
                  ) : (
                    s.title
                  )}
                  {s.grade && <span className="lp-pill">{s.grade}</span>}
                </h3>
                <p className="lp-muted">{s.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="travel">
        <SectionTitle title={t.home.travel} />
        <TravelGlobe />
      </section>

      <div className="lp-grid-2 lp-grid-top">
        <section>
          <SectionTitle title={t.home.experience} aside={profile.work.length} />
          <ol className="lp-card lp-list">
            {profile.work.map((w) => (
              <li key={w.title}>
                <div className="lp-list-meta">
                  {w.current && <i className="lp-live" aria-hidden="true" />}
                  {w.date} ·{" "}
                  {w.url ? (
                    <a href={w.url} target="_blank" rel="noopener noreferrer">{w.company}</a>
                  ) : (
                    w.company
                  )}
                </div>
                <div className="lp-list-title">{w.title}</div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <SectionTitle title={t.home.education} aside={profile.education.length} />
          <ol className="lp-card lp-list">
            {profile.education.map((e) => (
              <li key={e.school}>
                <div className="lp-list-meta">{e.date}</div>
                <div className="lp-list-title">{e.school}</div>
                <div className="lp-list-sub">{e.degree}</div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section id="skills">
        <SectionTitle title={t.home.toolkit} />
        <div className="lp-card lp-toolkit">
          {[
            { title: t.skills.groupProduct, items: t.skills.product },
            { title: t.skills.groupDesign, items: t.skills.design },
            { title: t.skills.groupEngineering, items: t.skills.engineering },
          ].map((g) => (
            <div key={g.title}>
              <div className="lp-toolkit-title">{g.title}</div>
              <div className="lp-tags">
                {g.items.map((s) => <span key={s}>{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export function HomeFooter() {
  const { t } = useLocale();
  const profile = useProfile();
  const { openSettings } = useConsent();

  return (
    <footer className="lp-footer">
      <div className="lp-footer-id">
        <ProfileAvatar size="sm" />
        <div>
          <div className="lp-footer-name">{profile.name}</div>
          <div className="lp-muted">{t.home.footerTagline}</div>
        </div>
      </div>
      <SocialLinks source="footer" />
      <div className="lp-footer-bottom">
        <span>{t.footer.copyright}</span>
        <div className="lp-footer-links">
          <button
            type="button"
            onClick={() => {
              if (posthog.is_capturing()) posthog.capture("footer_link_clicked", { label: "privacy_settings" });
              openSettings();
            }}
          >
            {t.footer.privacySettingsLink}
          </button>
          <Link href="/impressum" onClick={() => posthog.capture("footer_link_clicked", { label: "imprint" })}>
            {t.footer.imprintLink}
          </Link>
          <a href="https://cv.liamhess.dev" onClick={() => posthog.capture("footer_link_clicked", { label: "cv" })}>
            {t.footer.backgroundLink} <ArrowUpRight width={12} height={12} />
          </a>
          <ThemeToggle />
          <LanguageSelector />
        </div>
      </div>
    </footer>
  );
}
