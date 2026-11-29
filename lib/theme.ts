'use client';

import { useSyncExternalStore } from 'react';
import { THEME_COOKIE } from './theme-cookie';

/**
 * Light / dark theme.
 *
 * With no `theme` cookie the site follows the OS setting through CSS
 * (`color-scheme: light dark` + `light-dark()` tokens in home.css), so the
 * first paint is right without any script. Picking a theme in the footer
 * writes the cookie and sets `data-theme` on <html>; the root layout reads the
 * same cookie so server-rendered pages come back in the chosen theme.
 */
export type Theme = 'light' | 'dark';

const CHANGE_EVENT = 'themechange';
const SYSTEM_LIGHT = '(prefers-color-scheme: light)';

export function currentTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  if (attr === 'light' || attr === 'dark') return attr;
  return window.matchMedia(SYSTEM_LIGHT).matches ? 'light' : 'dark';
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Calls `onChange` when the user picks a theme or the OS setting flips. */
export function subscribeTheme(onChange: () => void) {
  const mq = window.matchMedia(SYSTEM_LIGHT);
  mq.addEventListener('change', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    mq.removeEventListener('change', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** The theme in effect, or null during server render / hydration. */
export function useTheme(): Theme | null {
  return useSyncExternalStore(subscribeTheme, currentTheme, () => null);
}
