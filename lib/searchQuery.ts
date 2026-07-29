import { prisma } from "@/lib/db";
import { getArticles, type ArticleFilters, type ArticleListItem } from "@/lib/articleQuery";

const CANDIDATE_LIMIT = 200;
const TRIGRAM_THRESHOLD = 0.2;

/**
 * Returns article ids matching `keyword`, ranked by relevance, via:
 *  - full-text search against the title/summary tsvector (weighted, title heavier)
 *  - trigram similarity on title, for typo-tolerant partial matches
 *  - a match on any Tag (company/person/technology/...) mentioned in the article,
 *    so e.g. searching "Anthropic" also surfaces articles that mention it
 *    even if the literal word isn't in the title/summary.
 */
async function rankedKeywordArticleIds(keyword: string): Promise<string[]> {
  const textMatches = await prisma.$queryRaw<{ id: string; rank: number }[]>`
    SELECT id, ts_rank("searchVector", plainto_tsquery('english', ${keyword})) AS rank
    FROM "Article"
    WHERE "searchVector" @@ plainto_tsquery('english', ${keyword})
       OR similarity(title, ${keyword}) >= ${TRIGRAM_THRESHOLD}
    ORDER BY rank DESC
    LIMIT ${CANDIDATE_LIMIT};
  `;

  const matchedTags = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Tag"
    WHERE name ILIKE '%' || ${keyword} || '%'
       OR similarity(name, ${keyword}) >= ${TRIGRAM_THRESHOLD}
    LIMIT 20;
  `;

  const tagArticleIds =
    matchedTags.length > 0
      ? (
          await prisma.articleTag.findMany({
            where: { tagId: { in: matchedTags.map((t) => t.id) } },
            select: { articleId: true },
            take: CANDIDATE_LIMIT,
          })
        ).map((a) => a.articleId)
      : [];

  const orderedIds: string[] = [];
  const seen = new Set<string>();
  for (const m of textMatches) {
    if (!seen.has(m.id)) {
      orderedIds.push(m.id);
      seen.add(m.id);
    }
  }
  for (const id of tagArticleIds) {
    if (!seen.has(id)) {
      orderedIds.push(id);
      seen.add(id);
    }
  }
  return orderedIds;
}

export async function searchArticles(
  keyword: string,
  otherFilters: Omit<ArticleFilters, "ids"> = {}
): Promise<ArticleListItem[]> {
  const rankedIds = await rankedKeywordArticleIds(keyword);
  if (rankedIds.length === 0) return [];

  const { articles } = await getArticles(
    { ...otherFilters, ids: rankedIds },
    { limit: rankedIds.length }
  );

  const rank = new Map(rankedIds.map((id, i) => [id, i]));
  return [...articles].sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
}
