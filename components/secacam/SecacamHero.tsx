'use client';

import posthog from "posthog-js";
import { ExternalLink } from "lucide-react";
import { CaseHero } from "@/components/case/CaseStudy";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { SECACAM_APP_ICON, SECACAM_APP_STORE, SECACAM_SHOTS } from "@/lib/secacam/content";

const HERO_SHOTS = ["filters", "manage", "night"].map(
  (id) => SECACAM_SHOTS.find((s) => s.id === id)!.src,
);

export function SecacamHero() {
  const { t } = useLocale();
  const s = t.secacam;
  const h = s.hero;

  return (
    <CaseHero
      icon={SECACAM_APP_ICON}
      iconAlt={s.appIconAlt}
      name="ZEISS Secacam"
      headingLead={h.headingLead}
      headingAccent={h.headingAccent}
      lede={h.lede}
      shots={HERO_SHOTS}
      frame={{ width: 460, height: 998 }}
      stats={[
        { label: h.statLabels.role, value: h.metaRole },
        { label: h.statLabels.since, value: h.metaSince },
        { label: h.statLabels.scale, value: h.metaScale },
        { label: h.statLabels.platforms, value: h.metaPlatforms },
      ]}
    >
      <a
        href={SECACAM_APP_STORE}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-primary"
        onClick={() =>
          posthog.capture("secacam_cta_clicked", {
            source: "case_study_hero",
            target: "app_store",
          })
        }
      >
        {h.ctaAppStore}
        <ExternalLink width={13} height={13} />
      </a>
      <a href="#videos" className="btn btn-ghost">
        {h.ctaVideos}
      </a>
    </CaseHero>
  );
}
