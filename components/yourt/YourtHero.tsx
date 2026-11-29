'use client';

import { CaseHero } from "@/components/case/CaseStudy";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { YOURT_APP_ICON, YOURT_SHOTS, YOURT_SHOT_FRAME } from "@/lib/yourt/content";

const HERO_SHOTS = ["map", "timetable", "expenses"].map(
  (id) => YOURT_SHOTS.find((s) => s.id === id)!.src,
);

export function YourtHero() {
  const { t } = useLocale();
  const y = t.yourt;
  const h = y.hero;

  return (
    <CaseHero
      icon={YOURT_APP_ICON}
      iconAlt={y.appIconAlt}
      name="Yourt"
      headingLead={h.headingLead}
      headingAccent={h.headingAccent}
      lede={h.lede}
      shots={HERO_SHOTS}
      frame={YOURT_SHOT_FRAME}
      stats={[
        { label: h.statLabels.role, value: h.metaRole },
        { label: h.statLabels.since, value: h.metaSince },
        { label: h.statLabels.scale, value: h.metaScale },
        { label: h.statLabels.platforms, value: h.metaPlatforms },
      ]}
    >
      <a href="#showcase" className="btn btn-primary">
        {h.ctaScreens}
      </a>
      <a href="#build" className="btn btn-ghost">
        {h.ctaBuild}
      </a>
    </CaseHero>
  );
}
