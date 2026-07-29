const KNOWN_PUBLICATIONS = [
  "TechCrunch",
  "The Verge",
  "Ars Technica",
  "Wired",
  "Engadget",
  "VentureBeat",
  "Crunchbase News",
  "Krebs on Security",
  "The Hacker News",
  "BleepingComputer",
  "CoinDesk",
  "Cointelegraph",
  "Decrypt",
  "The Block",
];

// Strips a trailing " - <Publication>" / " | <Publication>" / " — <Publication>" suffix.
const SITE_SUFFIX_PATTERN = new RegExp(
  ` +[-|–—] +(${KNOWN_PUBLICATIONS.join("|")})$`,
  "i"
);

export function normalizeTitle(rawTitle: string): string {
  return rawTitle
    .toLowerCase()
    .replace(SITE_SUFFIX_PATTERN, "")
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "ref",
  "source",
]);

export function canonicalizeUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    for (const param of Array.from(url.searchParams.keys())) {
      if (TRACKING_PARAMS.has(param.toLowerCase())) {
        url.searchParams.delete(param);
      }
    }
    url.hash = "";
    return url.toString();
  } catch {
    return rawUrl;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
