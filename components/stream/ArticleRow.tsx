import Link from "next/link";
import { Chip } from "@/components/common/Chip";
import { timeAgo } from "@/lib/timeAgo";
import type { ArticleListItem } from "@/lib/articleQuery";

export function ArticleRow({ article }: { article: ArticleListItem }) {
  const duplicateCount = article._count.duplicates;

  return (
    <div className="flex items-start gap-3 px-4 py-2.5 border-b border-border hover:bg-surface transition-colors duration-100">
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <Link
            href={`/article/${article.id}`}
            className="text-[13px] font-medium hover:text-accent transition-colors duration-100 truncate"
          >
            {article.title}
          </Link>
          {duplicateCount > 0 ? (
            <Link
              href={`/article/${article.id}`}
              className="shrink-0 text-[11px] text-foreground-muted hover:text-accent"
            >
              +{duplicateCount} other {duplicateCount === 1 ? "source" : "sources"}
            </Link>
          ) : null}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-foreground-muted">{article.publication.name}</span>
          {article.region ? (
            <Chip variant="region" href={`/regions/${article.region.slug}`}>
              {article.region.label}
            </Chip>
          ) : null}
          {article.articleCategories.slice(0, 3).map(({ category }) => (
            <Chip key={category.id} variant="category" href={`/categories/${category.slug}`}>
              {category.label}
            </Chip>
          ))}
          {article.articleEventTypes.slice(0, 2).map(({ eventType }) => (
            <Chip key={eventType.id} variant="eventType" href={`/event-types/${eventType.slug}`}>
              {eventType.label}
            </Chip>
          ))}
          {article.articleTags
            .filter((t) => t.tag.type === "company")
            .slice(0, 3)
            .map(({ tag }) => (
              <Chip key={tag.id} variant="tag" href={`/companies/${tag.slug}`}>
                {tag.name}
              </Chip>
            ))}
        </div>
      </div>
      <span className="shrink-0 text-[11px] text-foreground-muted tabular-nums w-16 text-right">
        {timeAgo(article.publishedAt)}
      </span>
    </div>
  );
}
