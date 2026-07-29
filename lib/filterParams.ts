import type { ArticleCursor, ArticleFilters } from "@/lib/articleQuery";

export type ParsedListParams = {
  filters: ArticleFilters;
  keyword?: string;
  cursor?: ArticleCursor;
};

function splitCsv(value: string | null): string[] | undefined {
  if (!value) return undefined;
  const parts = value.split(",").map((s) => s.trim()).filter(Boolean);
  return parts.length > 0 ? parts : undefined;
}

/**
 * Shared parser for the URL search params used by both the server-rendered
 * list pages and /api/articles, so filter semantics never drift between them.
 */
export function parseListParams(searchParams: URLSearchParams): ParsedListParams {
  const category = splitCsv(searchParams.get("category"));
  const eventType = splitCsv(searchParams.get("eventType"));
  const region = searchParams.get("region") ?? undefined;
  const country = searchParams.get("country") ?? undefined;
  const tag = searchParams.get("tag") ?? undefined;
  const publication = searchParams.get("publication") ?? undefined;
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const keyword = searchParams.get("q") ?? undefined;
  const cursorParam = searchParams.get("cursor");

  let cursor: ArticleCursor | undefined;
  if (cursorParam) {
    const [publishedAt, id] = cursorParam.split("|");
    if (publishedAt && id) cursor = { publishedAt, id };
  }

  const filters: ArticleFilters = {
    categorySlugs: category,
    eventTypeSlugs: eventType,
    regionSlug: region,
    countrySlug: country,
    tagSlug: tag,
    publicationSlug: publication,
    dateFrom: from ? new Date(from) : undefined,
    dateTo: to ? new Date(to) : undefined,
  };

  return { filters, keyword, cursor };
}

export function encodeCursor(cursor: ArticleCursor): string {
  return `${cursor.publishedAt}|${cursor.id}`;
}

/** Serializes filters + keyword back into a query string, e.g. for FilterBar links or client-side "load more" fetches. */
export function filtersToSearchParams(
  filters: ArticleFilters,
  extra: { keyword?: string; cursor?: ArticleCursor } = {}
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.categorySlugs?.length) params.set("category", filters.categorySlugs.join(","));
  if (filters.eventTypeSlugs?.length) params.set("eventType", filters.eventTypeSlugs.join(","));
  if (filters.regionSlug) params.set("region", filters.regionSlug);
  if (filters.countrySlug) params.set("country", filters.countrySlug);
  if (filters.tagSlug) params.set("tag", filters.tagSlug);
  if (filters.publicationSlug) params.set("publication", filters.publicationSlug);
  if (filters.dateFrom) params.set("from", filters.dateFrom.toISOString());
  if (filters.dateTo) params.set("to", filters.dateTo.toISOString());
  if (extra.keyword) params.set("q", extra.keyword);
  if (extra.cursor) params.set("cursor", encodeCursor(extra.cursor));
  return params;
}
