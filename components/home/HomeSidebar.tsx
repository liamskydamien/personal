'use client';

import posthog from "posthog-js";
import { Github, Instagram, Linkedin, Threads } from "iconoir-react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useLocale, useProfile } from "@/lib/i18n/LocaleProvider";
import type { RichText } from "@/lib/i18n/translations";

export function Rich({ parts }: { parts: RichText }) {
  return (
    <>
      {parts.map((part, i) =>
        part.b ? <strong key={i}>{part.t}</strong> : part.t
      )}
    </>
  );
}

export function SocialLinks({ source }: { source: string }) {
  const { contact } = useProfile();
  const links = [
    { id: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/in/${contact.linkedin}/`, Icon: Linkedin },
    { id: "github", label: "GitHub", href: `https://github.com/${contact.github}`, Icon: Github },
    { id: "instagram", label: "Instagram", href: `https://www.instagram.com/${contact.instagram}/`, Icon: Instagram },
    { id: "threads", label: "Threads", href: `https://www.threads.net/${contact.threads}/`, Icon: Threads },
  ];
  return (
    <div className="lp-socials">
      {links.map(({ id, label, href, Icon }) => (
        <a
          key={id}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          onClick={() => posthog.capture("social_link_clicked", { platform: id, source })}
        >
          <Icon width={16} height={16} />
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}

export function HomeSidebar() {
  const { t } = useLocale();
  const profile = useProfile();

  return (
    <aside className="lp-aside">
      <div className="lp-id">
        <div className="lp-avatar" aria-hidden="true">
          {profile.initials}
        </div>
        <div>
          <h1 className="lp-name">{profile.name}</h1>
          <div className="lp-location">
            <MapPin width={14} height={14} aria-hidden="true" />
            {profile.location}
          </div>
        </div>
      </div>
      <p className="lp-bio"><Rich parts={t.home.bio1} /></p>
      <p className="lp-bio"><Rich parts={t.home.bio2} /></p>
      <p className="lp-bio"><Rich parts={t.home.bio3} /></p>

      <div className="lp-mailbox">
        <span className="lp-mailbox-addr">{profile.contact.email}</span>
        <a
          className="lp-btn"
          href={`mailto:${profile.contact.email}`}
          onClick={() => posthog.capture("contact_email_clicked", { source: "sidebar" })}
        >
          {t.home.emailCta}
        </a>
      </div>

      <SocialLinks source="sidebar" />

      <div className="lp-aside-links">
        <a
          href="https://cv.liamhess.dev"
          onClick={() => posthog.capture("nav_link_clicked", { label: "cv", external: true })}
        >
          {t.nav.cv} <ArrowUpRight width={12} height={12} />
        </a>
        <a
          href="https://medium.com/@liamskydamien"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => posthog.capture("nav_link_clicked", { label: "blog", external: true })}
        >
          {t.nav.blog} <ArrowUpRight width={12} height={12} />
        </a>
      </div>
    </aside>
  );
}
