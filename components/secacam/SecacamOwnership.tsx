'use client';

import { CaseRole } from "@/components/case/CaseStudy";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { SECACAM_STACK } from "@/lib/secacam/content";

export function SecacamOwnership() {
  const { t } = useLocale();
  const o = t.secacam.owned;

  return (
    <CaseRole
      label="Secacam role"
      eyebrow={o.eyebrow}
      title={o.title}
      lede={o.lede}
      points={Object.values(o.points)}
      teamTitle={o.teamTitle}
      teamText={o.teamText}
      stackTitle={o.stackTitle}
      stack={SECACAM_STACK}
    />
  );
}
