/**
 * Keyword rules that attach extra Category tags to an article based on its
 * text, on top of whatever default category its Source carries. The
 * Category *values* are DB rows (see prisma/seed.ts) — only these trigger
 * patterns are code, which is a normal classification-heuristic concern,
 * not a taxonomy one.
 */
export const CATEGORY_RULES: { slug: string; patterns: RegExp[] }[] = [
  { slug: "artificial-intelligence", patterns: [/\bAI\b/, /\bartificial intelligence\b/i, /\bmachine learning\b/i, /\bLLM\b/] },
  { slug: "agentic-ai", patterns: [/\bagentic\b/i, /\bAI agents?\b/i, /\bautonomous agents?\b/i] },
  { slug: "sovereign-ai", patterns: [/\bsovereign AI\b/i, /\bnational AI strategy\b/i] },
  { slug: "robotics", patterns: [/\brobot(ic)?s?\b/i, /\bhumanoid\b/i] },
  { slug: "semiconductors", patterns: [/\bchip(s)?\b/i, /\bsemiconductors?\b/i, /\bfoundry\b/i, /\bwafer\b/i] },
  { slug: "cloud-computing", patterns: [/\bcloud computing\b/i, /\bhyperscaler\b/i] },
  { slug: "data-centres-infrastructure", patterns: [/\bdata cent(er|re)s?\b/i] },
  { slug: "cybersecurity", patterns: [/\bcybersecurity\b/i, /\bransomware\b/i, /\bbreach\b/i, /\bvulnerability\b/i, /\bmalware\b/i] },
  { slug: "blockchain", patterns: [/\bblockchain\b/i] },
  { slug: "cryptocurrency", patterns: [/\bcrypto(currency)?\b/i, /\bbitcoin\b/i, /\bethereum\b/i] },
  { slug: "fintech", patterns: [/\bfintech\b/i, /\bdigital payments?\b/i] },
  { slug: "quantum-computing", patterns: [/\bquantum\b/i] },
  { slug: "telecommunications", patterns: [/\b5G\b/, /\b6G\b/, /\btelecom(munications)?\b/i] },
  { slug: "climate-technology", patterns: [/\bclimate tech\b/i, /\bcarbon capture\b/i] },
  { slug: "defence-technology", patterns: [/\bdefen[cs]e tech\b/i, /\bmilitary\b/i] },
  { slug: "space-technology", patterns: [/\bspace(craft|flight)?\b/i, /\bsatellite\b/i, /\borbital\b/i] },
  { slug: "health-technology", patterns: [/\bhealthtech\b/i, /\bdigital health\b/i] },
  { slug: "biotechnology", patterns: [/\bbiotech(nology)?\b/i, /\bgenomics?\b/i] },
  { slug: "startups", patterns: [/\bstartup\b/i] },
];

export function matchCategorySlugs(text: string): string[] {
  const slugs: string[] = [];
  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((p) => p.test(text))) {
      slugs.push(rule.slug);
    }
  }
  return slugs;
}
