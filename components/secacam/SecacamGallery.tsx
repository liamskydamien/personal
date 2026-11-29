'use client';

import { CaseShowcase } from "@/components/case/CaseStudy";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { SECACAM_SHOTS } from "@/lib/secacam/content";

export function SecacamGallery() {
  const { t } = useLocale();
  const s = t.secacam;

  return (
    <CaseShowcase
      id="showcase"
      label="Secacam showcase"
      eyebrow={s.gallery.eyebrow}
      title={s.gallery.title}
      lede={s.gallery.lede}
      scroller={s.scroller}
      shots={SECACAM_SHOTS.map((shot) => ({
        id: shot.id,
        src: shot.src,
        caption: s.shots[shot.id].caption,
        alt: s.shots[shot.id].alt,
      }))}
    />
  );
}
