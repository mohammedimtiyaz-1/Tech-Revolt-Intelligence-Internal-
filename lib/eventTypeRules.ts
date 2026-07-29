/**
 * Keyword rules that attach Event Type tags to an article — the "what
 * happened" dimension, kept independent of Category (tech domain) and
 * Region (geography) so any combination of the three is a plain AND filter.
 */
export const EVENT_TYPE_RULES: { slug: string; patterns: RegExp[] }[] = [
  { slug: "funding-round", patterns: [/\braises?\s+\$/i, /\bfunding round\b/i, /\bseed round\b/i, /\bSeries [A-F]\b/, /\bventure capital\b/i] },
  { slug: "acquisition", patterns: [/\bacquir(e|es|ed|ing|es)\b/i, /\bto buy\b/i, /\btakeover\b/i] },
  { slug: "merger", patterns: [/\bmerger\b/i, /\bmerges? with\b/i] },
  { slug: "ipo", patterns: [/\bIPO\b/, /\bpublic offering\b/i, /\bgoes? public\b/i] },
  { slug: "product-launch", patterns: [/\blaunches?\b/i, /\bunveils?\b/i, /\breleases? (a |its )?new\b/i, /\bannounces? (a |its )?new\b/i] },
  { slug: "partnership", patterns: [/\bpartners? with\b/i, /\bpartnership\b/i, /\bcollaborat(es|ion)\b/i] },
  { slug: "government-policy", patterns: [/\bpolicy\b/i, /\bexecutive order\b/i, /\blegislation\b/i] },
  { slug: "regulation", patterns: [/\bregulat(es|ion|or)\b/i, /\bantitrust\b/i, /\bcompliance\b/i, /\bban(s|ned)?\b/i] },
  { slug: "research-breakthrough", patterns: [/\bresearchers?\b/i, /\bstudy finds\b/i, /\bbreakthrough\b/i, /\bpeer-reviewed\b/i] },
  { slug: "leadership-change", patterns: [/\bappoints?\b/i, /\bsteps? down\b/i, /\bnamed (CEO|CTO|CFO|COO)\b/i, /\bresigns?\b/i, /\bhires? .*(CEO|CTO|CFO)\b/i] },
  { slug: "market-expansion", patterns: [/\bexpands? (into|to)\b/i, /\benters? the .* market\b/i] },
  { slug: "contract-award", patterns: [/\bawarded\b/i, /\bwins? contract\b/i, /\bcontract worth\b/i] },
  { slug: "infrastructure-deployment", patterns: [/\bdeploys?\b/i, /\bbuilds? (a |new )?data cent(er|re)\b/i] },
  { slug: "layoffs", patterns: [/\blayoffs?\b/i, /\bjob cuts\b/i, /\blays? off\b/i] },
];

export function matchEventTypeSlugs(text: string): string[] {
  const slugs: string[] = [];
  for (const rule of EVENT_TYPE_RULES) {
    if (rule.patterns.some((p) => p.test(text))) {
      slugs.push(rule.slug);
    }
  }
  return slugs;
}
