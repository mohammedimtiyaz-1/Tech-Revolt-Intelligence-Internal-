import { getArticles, type ArticleFilters } from "@/lib/articleQuery";
import { searchArticles } from "@/lib/searchQuery";
import { parseListParams, filtersToSearchParams } from "@/lib/filterParams";
import { getCategoryOptions, getEventTypeOptions, getRegionOptions } from "@/lib/taxonomy";
import { FilterBar } from "@/components/stream/FilterBar";
import { ArticleStream } from "@/components/stream/ArticleStream";

export type SearchParamsInput = Record<string, string | string[] | undefined>;

function toURLSearchParams(searchParams: SearchParamsInput): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      if (value[0] !== undefined) params.set(key, value[0]);
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }
  return params;
}

export async function IntelligenceListPage({
  title,
  description,
  searchParams,
  pinnedFilters,
  showKeyword = false,
}: {
  title: string;
  description?: string;
  searchParams: SearchParamsInput;
  /** Filters fixed by the route (e.g. a specific category/region/tag detail page). */
  pinnedFilters?: Partial<ArticleFilters>;
  showKeyword?: boolean;
}) {
  const urlParams = toURLSearchParams(searchParams);
  const { filters: parsedFilters, keyword } = parseListParams(urlParams);
  const filters: ArticleFilters = { ...parsedFilters, ...pinnedFilters };

  const [categories, eventTypes, regions] = await Promise.all([
    getCategoryOptions(),
    getEventTypeOptions(),
    getRegionOptions(),
  ]);

  const { articles, nextCursor } = keyword
    ? { articles: await searchArticles(keyword, filters), nextCursor: null }
    : await getArticles(filters);

  const queryString = filtersToSearchParams(filters, { keyword }).toString();

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="h-14 flex items-center justify-between px-4 border-b border-border shrink-0">
        <div>
          <h1 className="text-[14px] font-semibold">{title}</h1>
          {description ? <p className="text-[11px] text-foreground-muted">{description}</p> : null}
        </div>
      </div>
      <FilterBar
        categories={categories}
        eventTypes={eventTypes}
        regions={regions}
        showKeyword={showKeyword}
        hideCategory={Boolean(pinnedFilters?.categorySlugs)}
        hideEventType={Boolean(pinnedFilters?.eventTypeSlugs)}
        hideRegion={Boolean(pinnedFilters?.regionSlug)}
      />
      <div className="flex-1 overflow-y-auto">
        <ArticleStream
          key={queryString}
          initialArticles={articles}
          initialCursor={nextCursor}
          queryString={queryString}
        />
      </div>
    </div>
  );
}
