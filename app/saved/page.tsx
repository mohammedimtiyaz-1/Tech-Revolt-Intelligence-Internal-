import { prisma } from "@/lib/db";
import { getArticles } from "@/lib/articleQuery";
import { ArticleRow } from "@/components/stream/ArticleRow";
import { EmptyState } from "@/components/common/EmptyState";

export default async function SavedPage() {
  const saved = await prisma.savedArticle.findMany({
    select: { articleId: true },
    orderBy: { savedAt: "desc" },
  });
  const ids = saved.map((s) => s.articleId);

  const { articles } =
    ids.length > 0
      ? await getArticles({ ids, includeDuplicates: true })
      : { articles: [] };

  const orderedArticles = ids
    .map((id) => articles.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="flex flex-col flex-1">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <h1 className="text-[14px] font-semibold">Saved</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {orderedArticles.length === 0 ? (
          <EmptyState
            title="Nothing saved yet"
            description="Save an intelligence record from its detail page to pin it here for the team."
          />
        ) : (
          orderedArticles.map((article) => <ArticleRow key={article.id} article={article} />)
        )}
      </div>
    </div>
  );
}
