'use client';

import { CaseRole } from "@/components/case/CaseStudy";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { YOURT_STACK } from "@/lib/yourt/content";

export function YourtBuild() {
  const { t } = useLocale();
  const b = t.yourt.build;

  return (
    <CaseRole
      id="build"
      label="Yourt build"
      eyebrow={b.eyebrow}
      title={b.title}
      lede={b.lede}
      points={Object.values(b.points)}
      teamTitle={b.teamTitle}
      teamText={b.teamText}
      stackTitle={b.stackTitle}
      stack={YOURT_STACK}
    />
  );
}
