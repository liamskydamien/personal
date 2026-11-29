/**
 * Countries shown on the travel globe.
 *
 * `iso` picks the flag (country-flag-icons) and the display name; `numeric` is
 * the ISO 3166-1 numeric code used by the Natural Earth shapes. After editing,
 * run `node scripts/build-globe-dots.mjs` and add the flag import in TravelGlobe.
 * England has no country shape of its own, so it lights up the United Kingdom.
 */
export const VISITED = [
  { iso: "DE", numeric: "276" },
  { iso: "FR", numeric: "250" },
  { iso: "BE", numeric: "056" },
  { iso: "NL", numeric: "528" },
  { iso: "DK", numeric: "208" },
  { iso: "LU", numeric: "442" },
  { iso: "GB-ENG", numeric: "826" },
  { iso: "IE", numeric: "372" },
  { iso: "ES", numeric: "724" },
  { iso: "PT", numeric: "620" },
  { iso: "IT", numeric: "380" },
  { iso: "VA", numeric: "336" },
  { iso: "GR", numeric: "300" },
  { iso: "PL", numeric: "616" },
  { iso: "AT", numeric: "040" },
  { iso: "TR", numeric: "792" },
  { iso: "MA", numeric: "504" },
  { iso: "EG", numeric: "818" },
  { iso: "IL", numeric: "376" },
  { iso: "AE", numeric: "784" },
  { iso: "TH", numeric: "764" },
  { iso: "VN", numeric: "704" },
  { iso: "MY", numeric: "458" },
  { iso: "SG", numeric: "702" },
  { iso: "ID", numeric: "360" },
  { iso: "PH", numeric: "608" },
  { iso: "CN", numeric: "156" },
  { iso: "TW", numeric: "158" },
  { iso: "KR", numeric: "410" },
  { iso: "JP", numeric: "392" },
  { iso: "DO", numeric: "214" },
  { iso: "CH", numeric: "756" },
] as const;

export type VisitedIso = (typeof VISITED)[number]["iso"];

/** Localised country name; England isn't an ISO region, so it's spelled out. */
export function countryName(iso: VisitedIso, locale: string): string {
  if (iso === "GB-ENG") return locale === "de" ? "England" : "England";
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(iso) ?? iso;
  } catch {
    return iso;
  }
}
