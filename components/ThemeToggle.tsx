'use client';

import posthog from "posthog-js";
import { Moon, Sun } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { setTheme, useTheme, type Theme } from "@/lib/theme";

/**
 * Light / dark switch for the footer. The active state is drawn by CSS from
 * <html data-theme> and prefers-color-scheme, so it is correct on first paint;
 * aria-pressed fills in once the client knows the theme.
 */
export function ThemeToggle() {
  const { t } = useLocale();
  const theme = useTheme();

  const options: { value: Theme; label: string; Icon: typeof Sun }[] = [
    { value: "light", label: t.footer.themeLight, Icon: Sun },
    { value: "dark", label: t.footer.themeDark, Icon: Moon },
  ];

  function select(next: Theme) {
    if (next === theme) return;
    posthog.capture("theme_changed", { from: theme, to: next });
    setTheme(next);
  }

  return (
    <div className="theme-toggle" role="group" aria-label={t.footer.themeLabel}>
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          className={`theme-btn theme-btn--${value}`}
          onClick={() => select(value)}
          aria-pressed={theme === null ? undefined : theme === value}
          aria-label={label}
          title={label}
        >
          <Icon width={14} height={14} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
