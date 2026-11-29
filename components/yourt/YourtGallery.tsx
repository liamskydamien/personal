'use client';

import { CaseShowcase } from "@/components/case/CaseStudy";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { YOURT_SHOTS, YOURT_SHOT_FRAME } from "@/lib/yourt/content";

export function YourtGallery() {
  const { t } = useLocale();
  const y = t.yourt;

  return (
    <CaseShowcase
      id="showcase"
      label="Yourt showcase"
      eyebrow={y.gallery.eyebrow}
      title={y.gallery.title}
      lede={y.gallery.lede}
      scroller={y.scroller}
      project="yourt"
      frame={YOURT_SHOT_FRAME}
      shots={YOURT_SHOTS.map((shot) => ({
        id: shot.id,
        src: shot.src,
        caption: y.shots[shot.id].caption,
        alt: y.shots[shot.id].alt,
      }))}
    />
  );
}
