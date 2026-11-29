/**
 * Generates public/travel/globe-dots.json — the dot grid behind the travel globe.
 *
 *   node scripts/build-globe-dots.mjs
 *
 * Samples an evenly spaced grid of points on the sphere, keeps the ones on
 * land, and tags each dot with the visited country it falls in (if any).
 * Re-run after editing VISITED in lib/travel/visited.ts.
 *
 * Output: { step, dots: [lon*10, lat*10, countryIndex, ...], centroids: { [iso]: [lon, lat] } }
 * countryIndex is the position in VISITED, or -1 for unvisited land.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { geoBounds, geoCentroid, geoContains, geoArea } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** Degrees between dot rows; columns are spaced to match at every latitude. */
const STEP = 1;

// Parse the VISITED table out of the TS source so there is one list to edit.
const src = readFileSync(path.join(root, "lib/travel/visited.ts"), "utf8");
const visited = [...src.matchAll(/\{\s*iso:\s*"([A-Z-]+)",\s*numeric:\s*"(\d+)"/g)].map((m) => ({
  iso: m[1],
  numeric: m[2],
}));
if (!visited.length) throw new Error("No visited countries parsed from lib/travel/visited.ts");

const topo = require("world-atlas/countries-50m.json");
const countries = feature(topo, topo.objects.countries).features;
const land = countries.map((f) => ({ f, b: geoBounds(f), idx: visited.findIndex((v) => v.numeric === f.id) }));

function inBounds([[x0, y0], [x1, y1]], lon, lat) {
  if (lat < y0 || lat > y1) return false;
  return x0 <= x1 ? lon >= x0 && lon <= x1 : lon >= x0 || lon <= x1; // antimeridian
}

const dots = [];
const counts = new Array(visited.length).fill(0);
for (let lat = -90 + STEP / 2; lat < 90; lat += STEP) {
  const perRow = Math.max(1, Math.round((360 / STEP) * Math.cos((lat * Math.PI) / 180)));
  for (let i = 0; i < perRow; i++) {
    const lon = -180 + (i + 0.5) * (360 / perRow);
    const hit = land.find((c) => inBounds(c.b, lon, lat) && geoContains(c.f, [lon, lat]));
    if (!hit) continue;
    dots.push(Math.round(lon * 10), Math.round(lat * 10), hit.idx);
    if (hit.idx >= 0) counts[hit.idx]++;
  }
}

// Centroid of each visited country's largest polygon (so France isn't pulled toward Guiana).
const centroids = {};
visited.forEach((v, idx) => {
  const f = countries.find((c) => c.id === v.numeric);
  if (!f) {
    console.warn(`! ${v.iso} (${v.numeric}) not found in world-atlas`);
    return;
  }
  const polys =
    f.geometry.type === "MultiPolygon"
      ? f.geometry.coordinates.map((coordinates) => ({ type: "Polygon", coordinates }))
      : [f.geometry];
  const biggest = polys.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
  const [lon, lat] = geoCentroid(biggest);
  centroids[v.iso] = [+lon.toFixed(2), +lat.toFixed(2)];
  // Countries too small to catch a grid dot (Vatican, Singapore…) still get one.
  if (counts[idx] === 0) dots.push(Math.round(lon * 10), Math.round(lat * 10), idx);
});

const out = path.join(root, "public/travel/globe-dots.json");
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ step: STEP, dots, centroids }));
console.log(
  `${dots.length / 3} dots → ${path.relative(root, out)}\n` +
    visited.map((v, i) => `  ${v.iso.padEnd(6)} ${counts[i] || "1 (centroid)"}`).join("\n"),
);
