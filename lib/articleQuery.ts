import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type ArticleFilters = {
  categorySlugs?: string[];
  eventTypeSlugs?: string[];
  regionSlug?: string;
  countrySlug?: string;
  tagSlug?: string;
  publicationSlug?: string;
  dateFrom?: Date;
  dateTo?: Date;
  /** Restrict to this set of article ids (used by keyword search), order not preserved. */
  ids?: string[];
  /** Include collapsed duplicates. Default false — the stream shows canonical articles only. */
  includeDuplicates?: boolean;
};

export type ArticleCursor = { publishedAt: string; id: string };

const ARTICLE_LIST_SELECT = {
  id: true,
  title: true,
  url: true,
  summary: true,
  language: true,
  publishedAt: true,
  collectedAt: true,
  duplicateOfId: true,
  source: { select: { id: true, name: true, type: true } },
  publication: { select: { id: true, name: true, slug: true, homepageUrl: true } },
  region: { select: { id: true, slug: true, label: true } },
  articleCategories: { select: { category: { select: { id: true, slug: true, label: true } } } },
  articleEventTypes: { select: { eventType: { select: { id: true, slug: true, label: true } } } },
  articleCountries: { select: { country: { select: { id: true, slug: true, label: true } } } },
  articleTags: { select: { tag: { select: { id: true, slug: true, name: true, type: true } } } },
  _count: { select: { duplicates: true } },
} satisfies Prisma.ArticleSelect;

export type ArticleListItem = Prisma.ArticleGetPayload<{ select: typeof ARTICLE_LIST_SELECT }>;

function buildWhere(filters: ArticleFilters): Prisma.ArticleWhereInput {
  const where: Prisma.ArticleWhereInput = {};

  if (!filters.includeDuplicates) {
    where.duplicateOfId = null;
  }
  if (filters.ids) {
    where.id = { in: filters.ids };
  }
  if (filters.categorySlugs && filters.categorySlugs.length > 0) {
    where.articleCategories = { some: { category: { slug: { in: filters.categorySlugs } } } };
  }
  if (filters.eventTypeSlugs && filters.eventTypeSlugs.length > 0) {
    where.articleEventTypes = { some: { eventType: { slug: { in: filters.eventTypeSlugs } } } };
  }
  if (filters.regionSlug) {
    where.region = { slug: filters.regionSlug };
  }
  if (filters.countrySlug) {
    where.articleCountries = { some: { country: { slug: filters.countrySlug } } };
  }
  if (filters.tagSlug) {
    where.articleTags = { some: { tag: { slug: filters.tagSlug } } };
  }
  if (filters.publicationSlug) {
    where.publication = { slug: filters.publicationSlug };
  }
  if (filters.dateFrom || filters.dateTo) {
    where.publishedAt = {
      ...(filters.dateFrom ? { gte: filters.dateFrom } : {}),
      ...(filters.dateTo ? { lte: filters.dateTo } : {}),
    };
  }

  return where;
}

export async function getArticles(
  filters: ArticleFilters,
  options: { cursor?: ArticleCursor; limit?: number } = {}
): Promise<{ articles: ArticleListItem[]; nextCursor: ArticleCursor | null }> {
  const limit = options.limit ?? 50;
  const where = buildWhere(filters);

  if (options.cursor) {
    where.OR = [
      { publishedAt: { lt: new Date(options.cursor.publishedAt) } },
      {
        publishedAt: new Date(options.cursor.publishedAt),
        id: { lt: options.cursor.id },
      },
    ];
  }

  const articles = await prisma.article.findMany({
    where,
    select: ARTICLE_LIST_SELECT,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });

  const hasMore = articles.length > limit;
  const page = hasMore ? articles.slice(0, limit) : articles;
  const last = page[page.length - 1];

  return {
    articles: page,
    nextCursor: hasMore && last ? { publishedAt: last.publishedAt.toISOString(), id: last.id } : null,
  };
}

export async function getArticleById(id: string) {
  return prisma.article.findUnique({
    where: { id },
    select: {
      ...ARTICLE_LIST_SELECT,
      normalizedTitle: true,
      contentHash: true,
    },
  });
}

export async function getRelatedSources(canonicalId: string) {
  return prisma.article.findMany({
    where: { duplicateOfId: canonicalId },
    select: {
      id: true,
      url: true,
      publishedAt: true,
      publication: { select: { name: true, slug: true } },
    },
    orderBy: { publishedAt: "asc" },
  });
}
