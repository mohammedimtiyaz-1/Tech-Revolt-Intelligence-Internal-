import Parser from "rss-parser";
import { prisma } from "@/lib/db";
import { canonicalizeUrl } from "@/lib/normalize";
import { resolveDuplicate, repointClusterToNewCanonical } from "@/lib/dedupe";
import { matchTags, matchCountries } from "@/lib/entityMatch";
import { matchCategorySlugs } from "@/lib/categoryRules";
import { matchEventTypeSlugs } from "@/lib/eventTypeRules";

const parser = new Parser();

export type PollRunResult = {
  activeSources: number;
  polledSources: number;
  successfulSources: number;
  failedSources: number;
  createdArticles: number;
  skippedArticles: number;
  itemErrors: number;
};

type PollSourceResult = {
  createdArticles: number;
  skippedArticles: number;
  itemErrors: number;
  failed: boolean;
};

function parsePublishedAt(item: Parser.Item): Date {
  const raw = item.isoDate ?? item.pubDate;
  if (!raw) return new Date();
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function stripHtml(html?: string): string | undefined {
  if (!html) return undefined;
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() || undefined;
}

async function ingestItem(item: Parser.Item, source: {
  id: string;
  publicationId: string;
  defaultCategoryId: string | null;
}) {
  if (!item.link || !item.title) return false;

  const url = canonicalizeUrl(item.link);
  const publishedAt = parsePublishedAt(item);
  const summary = stripHtml(item.contentSnippet ?? item.content);
  const text = `${item.title} ${summary ?? ""}`;

  const existing = await prisma.article.findUnique({ where: { url }, select: { id: true } });
  if (existing) return false; // already collected, nothing to do

  const dup = await resolveDuplicate(item.title, publishedAt);

  const [tagMatches, countryMatches] = await Promise.all([
    matchTags(text),
    matchCountries(text),
  ]);
  const categorySlugs = new Set(matchCategorySlugs(text));
  const eventTypeSlugs = new Set(matchEventTypeSlugs(text));

  const [categories, eventTypes] = await Promise.all([
    prisma.category.findMany({ where: { slug: { in: [...categorySlugs] } }, select: { id: true } }),
    prisma.eventType.findMany({ where: { slug: { in: [...eventTypeSlugs] } }, select: { id: true } }),
  ]);

  const categoryIds = new Set(categories.map((c) => c.id));
  if (source.defaultCategoryId) categoryIds.add(source.defaultCategoryId);

  // Region is derived from the first matched country's region — geography
  // is only ever inferred from Country mentions in the text, never guessed.
  let regionId: string | null = null;
  if (countryMatches[0]) {
    const country = await prisma.country.findUnique({
      where: { id: countryMatches[0].id },
      select: { regionId: true },
    });
    regionId = country?.regionId ?? null;
  }

  const created = await prisma.article.create({
    data: {
      title: item.title,
      url,
      normalizedTitle: dup.normalizedTitle,
      summary,
      publishedAt,
      sourceId: source.id,
      publicationId: source.publicationId,
      regionId,
      contentHash: dup.contentHash,
      duplicateOfId: dup.duplicateOfId,
      articleCategories: {
        create: [...categoryIds].map((categoryId) => ({ categoryId })),
      },
      articleEventTypes: {
        create: eventTypes.map((et) => ({ eventTypeId: et.id })),
      },
      articleTags: {
        create: tagMatches.map((m) => ({ tagId: m.id, matchedAs: m.matchedAs })),
      },
      articleCountries: {
        create: countryMatches.map((m) => ({ countryId: m.id, matchedAs: m.matchedAs })),
      },
    },
    select: { id: true },
  });

  if (dup.displacedCanonicalId) {
    await repointClusterToNewCanonical(dup.displacedCanonicalId, created.id);
  }

  return true;
}

export async function pollSource(source: {
  id: string;
  feedUrl: string;
  publicationId: string;
  defaultCategoryId: string | null;
}): Promise<PollSourceResult> {
  let createdArticles = 0;
  let skippedArticles = 0;
  let itemErrors = 0;
  try {
    const feed = await parser.parseURL(source.feedUrl);
    for (const item of feed.items) {
      try {
        if (await ingestItem(item, source)) {
          createdArticles++;
        } else {
          skippedArticles++;
        }
      } catch (err) {
        itemErrors++;
        console.error(`[worker] failed to ingest item from ${source.feedUrl}:`, err);
      }
    }
    await prisma.source.update({
      where: { id: source.id },
      data: { lastPolledAt: new Date(), lastSuccessAt: new Date(), lastErrorMessage: null },
    });
    return { createdArticles, skippedArticles, itemErrors, failed: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[worker] failed to poll ${source.feedUrl}:`, message);
    await prisma.source.update({
      where: { id: source.id },
      data: { lastPolledAt: new Date(), lastErrorAt: new Date(), lastErrorMessage: message },
    });
    return { createdArticles, skippedArticles, itemErrors, failed: true };
  }
}

export async function pollDueSources(options: { force?: boolean } = {}): Promise<PollRunResult> {
  const sources = await prisma.source.findMany({
    where: { active: true },
    select: { id: true, feedUrl: true, publicationId: true, defaultCategoryId: true, lastPolledAt: true, pollIntervalMins: true },
  });

  const due = sources.filter((s) => {
    if (options.force) return true;
    if (!s.lastPolledAt) return true;
    const dueAt = new Date(s.lastPolledAt.getTime() + s.pollIntervalMins * 60_000);
    return dueAt <= new Date();
  });

  console.log(`[worker] polling ${due.length}/${sources.length} due sources...`);
  const result: PollRunResult = {
    activeSources: sources.length,
    polledSources: due.length,
    successfulSources: 0,
    failedSources: 0,
    createdArticles: 0,
    skippedArticles: 0,
    itemErrors: 0,
  };
  for (const source of due) {
    console.log(`[worker] polling ${source.feedUrl}`);
    const sourceResult = await pollSource(source);
    result.createdArticles += sourceResult.createdArticles;
    result.skippedArticles += sourceResult.skippedArticles;
    result.itemErrors += sourceResult.itemErrors;
    if (sourceResult.failed) {
      result.failedSources++;
    } else {
      result.successfulSources++;
    }
  }
  console.log("[worker] poll cycle complete:", result);
  return result;
}
