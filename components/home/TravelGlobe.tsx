'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import posthog from "posthog-js";
import {
  AE, AT, BE, CH, CN, DE, DK, DO, EG, ES, FR, GB_ENG, GR, ID, IE, IL, IT, JP, KR,
  LU, MA, MY, NL, PH, PL, PT, SG, TH, TR, TW, VA, VN,
} from "country-flag-icons/react/1x1";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { VISITED, countryName, type VisitedIso } from "@/lib/travel/visited";
import { currentTheme, subscribeTheme, type Theme } from "@/lib/theme";

const FLAGS: Record<VisitedIso, typeof DE> = {
  DE, FR, BE, NL, DK, LU, "GB-ENG": GB_ENG, IE, ES, PT, IT, VA, GR, PL, AT, TR,
  MA, EG, IL, AE, TH, VN, MY, SG, ID, PH, CN, TW, KR, JP, DO, CH,
};

type GlobeData = { step: number; dots: number[]; centroids: Record<string, [number, number]> };

const DEG = Math.PI / 180;
const AUTO_SPIN = 0.08; // rad/s
const MAX_TILT = 1.1; // rad, keeps the poles from flipping over
const START: [number, number] = [-12 * DEG, 12 * DEG]; // Europe-ish, tilted north
/** Globe radius as a share of the card width; large values crop it to a partial view. */
const ZOOM = 0.60;
/** Globe centre as a share of the card size — low and to the right, so about half shows. */
const CENTER_X = 0.64;
const CENTER_Y = 0.8;

/** Where a hovered country should land, as a share of the card size (the middle of the card). */
const FOCUS_X = 0.5;
const FOCUS_Y = 0.5;

/**
 * Rotation [lon, tilt] that puts (lonDeg, latDeg) at screen point (tx, ty), given in
 * globe units (1 = radius, y up). Inverse of the yaw-then-tilt transform in draw().
 */
function rotationFor(lonDeg: number, latDeg: number, tx: number, ty: number, currentTilt: number): [number, number] {
  const lat = latDeg * DEG;
  const cosLat = Math.cos(lat), sinLat = Math.sin(lat);
  // yaw: x after rotation must equal tx; keep the point on the front hemisphere
  const sx = Math.max(-1, Math.min(1, tx / Math.max(cosLat, 1e-6)));
  const lon = Math.asin(sx) - lonDeg * DEG;
  const z1 = cosLat * Math.sqrt(1 - sx * sx);
  // tilt: sinLat·cosT − z1·sinT = ty  →  R·cos(T + α) = ty
  const R = Math.hypot(sinLat, z1);
  const alpha = Math.atan2(z1, sinLat);
  const a = Math.acos(Math.max(-1, Math.min(1, ty / R)));
  const candidates = [a - alpha, -a - alpha]
    .map((t) => Math.atan2(Math.sin(t), Math.cos(t)))
    .filter((t) => sinLat * Math.sin(t) + z1 * Math.cos(t) > 0); // facing the viewer
  const tilt = (candidates.length ? candidates : [currentTilt]).reduce((best, t) =>
    Math.abs(t - currentTilt) < Math.abs(best - currentTilt) ? t : best,
  );
  return [lon, Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt))];
}

/** Colours follow the .lp palette in styles/home.css. */
const VISITED_RGB = [16, 185, 129]; // emerald-500, a shade under --lp-accent

/** Canvas colours per theme (canvas can't read the CSS light-dark() tokens). */
const PALETTE: Record<Theme, { body: [string, string]; edge: string; land: number[]; active: number[]; rim: number[] }> = {
  dark: { body: ["#0b0b0b", "#050505"], edge: "rgba(255,255,255,0.12)", land: [248, 248, 248], active: [110, 231, 183], rim: [255, 255, 255] },
  light: { body: ["#ffffff", "#ececec"], edge: "rgba(0,0,0,0.12)", land: [24, 24, 24], active: [4, 120, 87], rim: [0, 0, 0] },
};

/**
 * Dotted, draggable orthographic globe on a 2D canvas.
 * Dots are precomputed by scripts/build-globe-dots.mjs.
 */
function Globe({ focus }: { focus: VisitedIso | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const focusRef = useRef(focus);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Unit vectors + country index per dot, filled once the JSON arrives.
    let xs = new Float32Array(0), ys = xs, zs = xs;
    let country = new Int8Array(0);
    let centroids: GlobeData["centroids"] = {};
    let step = 1;

    let [lon, tilt] = START;
    let vLon = 0, vTilt = 0; // inertia after a drag
    let dragging = false;
    let lastX = 0, lastY = 0, lastT = 0;
    let idleUntil = 0; // auto-spin pauses briefly after interaction
    let size = 0, dpr = 1; // size = globe radius in CSS px
    let raf = 0;
    let visible = true;
    let alive = true;
    let theme = currentTheme();

    const controller = new AbortController();
    fetch("/travel/globe-dots.json", { signal: controller.signal })
      .then((r) => r.json() as Promise<GlobeData>)
      .then((data) => {
        const n = data.dots.length / 3;
        xs = new Float32Array(n); ys = new Float32Array(n); zs = new Float32Array(n);
        country = new Int8Array(n);
        for (let i = 0; i < n; i++) {
          const la = (data.dots[i * 3 + 1] / 10) * DEG;
          const lo = (data.dots[i * 3] / 10) * DEG;
          xs[i] = Math.cos(la) * Math.sin(lo);
          ys[i] = Math.sin(la);
          zs[i] = Math.cos(la) * Math.cos(lo);
          country[i] = data.dots[i * 3 + 2];
        }
        centroids = data.centroids;
        step = data.step;
        setReady(true);
        kick();
      })
      .catch(() => {});

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth * ZOOM;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      kick();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(canvas);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      const r = size * dpr;
      const c = w * CENTER_X;
      const cy = h * CENTER_Y;
      ctx.clearRect(0, 0, w, h);
      const pal = PALETTE[theme];
      const LAND = pal.land, ACTIVE_RGB = pal.active;

      // Sphere body: a faint lit disc so the back of the globe reads as solid.
      const body = ctx.createRadialGradient(c - r * 0.35, cy - r * 0.4, r * 0.1, c, cy, r);
      body.addColorStop(0, pal.body[0]);
      body.addColorStop(1, pal.body[1]);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(c, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.edge;
      ctx.lineWidth = dpr;
      ctx.stroke();

      const sinL = Math.sin(lon), cosL = Math.cos(lon);
      const sinT = Math.sin(tilt), cosT = Math.cos(tilt);
      const active = focusRef.current ? VISITED.findIndex((v) => v.iso === focusRef.current) : -1;
      const dot = Math.max(0.9 * dpr, (r * step * DEG) * 0.36);

      // Bucket by colour and depth band so we fill a handful of paths, not 12k.
      const BANDS = 6;
      const paths: Path2D[][] = [0, 1, 2].map(() => Array.from({ length: BANDS }, () => new Path2D()));
      const halo = new Path2D();
      for (let i = 0; i < xs.length; i++) {
        // yaw around Y, then tilt around X
        const x1 = xs[i] * cosL + zs[i] * sinL;
        const z1 = -xs[i] * sinL + zs[i] * cosL;
        const y2 = ys[i] * cosT - z1 * sinT;
        const z2 = ys[i] * sinT + z1 * cosT;
        if (z2 <= 0.02) continue;
        const px = c + x1 * r;
        const py = cy - y2 * r;
        if (px < -8 || px > w + 8 || py < -8 || py > h + 8) continue; // cropped by the card
        const k = country[i];
        const kind = k < 0 ? 0 : k === active ? 2 : 1;
        // shrink toward the limb, like dots on a real sphere
        const s = dot * (0.55 + 0.45 * z2);
        const band = Math.min(BANDS - 1, Math.floor(z2 * BANDS));
        paths[kind][band].moveTo(px + s, py);
        paths[kind][band].arc(px, py, s, 0, Math.PI * 2);
        if (kind === 2) {
          halo.moveTo(px + s * 2.6, py);
          halo.arc(px, py, s * 2.6, 0, Math.PI * 2);
        }
      }

      const rgba = (rgb: number[], a: number) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
      for (let b = 0; b < BANDS; b++) {
        const depth = (b + 0.5) / BANDS;
        ctx.fillStyle = rgba(LAND, 0.12 + 0.78 * depth);
        ctx.fill(paths[0][b]);
        ctx.fillStyle = rgba(VISITED_RGB, 0.45 + 0.55 * depth);
        ctx.fill(paths[1][b]);
        ctx.fillStyle = rgba(ACTIVE_RGB, 0.6 + 0.4 * depth);
        ctx.fill(paths[2][b]);
      }
      // soft halo behind the hovered country so tiny ones (Vatican, Singapore) still pop
      ctx.fillStyle = rgba(ACTIVE_RGB, 0.18);
      ctx.fill(halo);

      // Rim light
      const rim = ctx.createRadialGradient(c, cy, r * 0.82, c, cy, r);
      rim.addColorStop(0, rgba(pal.rim, 0));
      rim.addColorStop(1, rgba(pal.rim, 0.10));
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(c, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    let prev = performance.now();
    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      let moving = false;
      const target = focusRef.current ? centroids[focusRef.current] : undefined;
      if (target && !dragging) {
        // ease toward the hovered country, taking the short way round
        // the visible card centre, expressed relative to the (off-centre) globe
        const cw = canvas.clientWidth, ch = canvas.clientHeight;
        const tx = (cw * (FOCUS_X - CENTER_X)) / size;
        const ty = (ch * (CENTER_Y - FOCUS_Y)) / size;
        const [tLon, tTilt] = rotationFor(target[0], target[1], tx, ty, tilt);
        let dLon = tLon - lon;
        dLon = Math.atan2(Math.sin(dLon), Math.cos(dLon));
        const ease = reduceMotion ? 1 : 1 - Math.exp(-dt * 6);
        lon += dLon * ease;
        tilt += (tTilt - tilt) * ease;
        vLon = vTilt = 0;
        moving = Math.abs(dLon) + Math.abs(tTilt - tilt) > 0.001;
      } else if (!dragging) {
        if (Math.abs(vLon) + Math.abs(vTilt) > 0.002) {
          lon += vLon * dt;
          tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt + vTilt * dt));
          const decay = Math.exp(-dt * 3);
          vLon *= decay;
          vTilt *= decay;
          moving = true;
        } else {
          vLon = vTilt = 0;
        }
        if (!reduceMotion && now > idleUntil) {
          lon += AUTO_SPIN * dt;
          moving = true;
        }
      }

      draw();
      if (moving && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    function kick() {
      if (!raf && alive && size > 0) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    const onDown = (e: PointerEvent) => {
      dragging = true;
      vLon = vTilt = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = e.timeStamp;
      canvas.setPointerCapture(e.pointerId);
      canvas.dataset.dragging = "";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const r = size;
      const dx = (e.clientX - lastX) / r;
      const dy = (e.clientY - lastY) / r;
      const dt = Math.max(1, e.timeStamp - lastT) / 1000;
      lon += dx;
      tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt + dy));
      vLon = dx / dt;
      vTilt = dy / dt;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = e.timeStamp;
      draw();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      delete canvas.dataset.dragging;
      // a pause before the drag ends means "drop it here", not "fling it"
      if (e.timeStamp - lastT > 80) vLon = vTilt = 0;
      idleUntil = performance.now() + 2500;
      posthog.capture("travel_globe_dragged");
      kick();
    };
    const onVisibility = () => kick();

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    document.addEventListener("visibilitychange", onVisibility);
    // focus changes come from React; nudge the loop when they do
    canvas.addEventListener("globe:kick", kick);

    const unsubscribeTheme = subscribeTheme(() => {
      theme = currentTheme();
      kick();
    });

    return () => {
      alive = false;
      unsubscribeTheme();
      controller.abort();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("globe:kick", kick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    canvasRef.current?.dispatchEvent(new Event("globe:kick"));
  }, [focus]);

  return (
    <div className="lp-card lp-globe" data-ready={ready ? "" : undefined}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}

export function TravelGlobe() {
  const { t, locale } = useLocale();
  const [focus, setFocus] = useState<VisitedIso | null>(null);
  const name = focus ? countryName(focus, locale) : null;
  const flags = useMemo(
    () => [...VISITED].sort((a, b) =>
      countryName(a.iso, locale).localeCompare(countryName(b.iso, locale), locale),
    ),
    [locale],
  );

  return (
    <div className="lp-travel">
      <Globe focus={focus} />
      <div className="lp-travel-side">
        <div>
          <div className="lp-travel-big">
            <strong>{VISITED.length}</strong> <span className="lp-muted">{t.home.travelCountries}</span>
          </div>
          <div className="lp-travel-hint" aria-live="polite">
            {name ?? t.home.travelHint}
          </div>
        </div>
        <ul className="lp-flags" onMouseLeave={() => setFocus(null)}>
          {flags.map(({ iso }) => {
            const Flag = FLAGS[iso];
            const label = countryName(iso, locale);
            return (
              <li key={iso}>
                <button
                  type="button"
                  aria-label={label}
                  title={label}
                  aria-pressed={focus === iso}
                  onMouseEnter={() => setFocus(iso)}
                  onFocus={() => setFocus(iso)}
                  onBlur={() => setFocus(null)}
                  onClick={() => {
                    setFocus(iso);
                    posthog.capture("travel_flag_clicked", { country: iso });
                  }}
                >
                  <Flag />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
