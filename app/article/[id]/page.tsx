import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getArticleById, getRelatedSources } from "@/lib/articleQuery";
import { Chip } from "@/components/common/Chip";
import { RelatedSources } from "@/components/detail/RelatedSources";
import { SaveButton } from "@/components/detail/SaveButton";
import { timeAgo } from "@/lib/timeAgo";

type DetailArticle = NonNullable<Awaited<ReturnType<typeof getArticleById>>>;
type CategoryLink = DetailArticle["articleCategories"][number];
type EventTypeLink = DetailArticle["articleEventTypes"][number];
type CountryLink = DetailArticle["articleCountries"][number];
type TagLink = DetailArticle["articleTags"][number];

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const article = await getArticleById(id);
  if (!article) notFound();

  const canonicalId = article.duplicateOfId ?? article.id;
  const [relatedSources, saved] = await Promise.all([
    getRelatedSources(canonicalId),
    prisma.savedArticle.findUnique({ where: { articleId: id }, select: { id: true } }),
  ]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between text-[11px] text-foreground-muted">
          <span>{article.publication.name}</span>
          <span className="tabular-nums">{timeAgo(article.publishedAt)}</span>
        </div>

        <h1 className="mt-2 text-[19px] font-semibold leading-snug">{article.title}</h1>

        {article.summary ? (
          <p className="mt-3 text-[13px] text-foreground-muted leading-relaxed">{article.summary}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {article.region ? (
            <Chip variant="region" href={`/regions/${article.region.slug}`}>
              {article.region.label}
            </Chip>
          ) : null}
          {article.articleCategories.map(({ category }: CategoryLink) => (
            <Chip key={category.id} variant="category" href={`/categories/${category.slug}`}>
              {category.label}
            </Chip>
          ))}
          {article.articleEventTypes.map(({ eventType }: EventTypeLink) => (
            <Chip key={eventType.id} variant="eventType" href={`/event-types/${eventType.slug}`}>
              {eventType.label}
            </Chip>
          ))}
          {article.articleCountries.map(({ country }: CountryLink) => (
            <Chip key={country.id} variant="region" href={`/regions/${country.slug}`}>
              {country.label}
            </Chip>
          ))}
          {article.articleTags.map(({ tag }: TagLink) => (
            <Chip
              key={tag.id}
              variant="tag"
              href={tag.type === "company" ? `/companies/${tag.slug}` : tag.type === "person" ? `/people/${tag.slug}` : undefined}
            >
              {tag.name}
            </Chip>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-2">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="h-7 px-3 flex items-center text-[12px] bg-accent text-accent-foreground rounded hover:opacity-90 transition-opacity duration-100"
          >
            Read original ↗
          </a>
          <SaveButton articleId={article.id} saved={Boolean(saved)} />
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2 text-[11px] border-t border-border pt-4">
          <dt className="text-foreground-muted">Language</dt>
          <dd className="tabular-nums">{article.language}</dd>
          <dt className="text-foreground-muted">Published</dt>
          <dd className="tabular-nums">{new Date(article.publishedAt).toLocaleString()}</dd>
          <dt className="text-foreground-muted">Collected</dt>
          <dd className="tabular-nums">{new Date(article.collectedAt).toLocaleString()}</dd>
          <dt className="text-foreground-muted">Source URL</dt>
          <dd className="truncate">
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              {article.url}
            </a>
          </dd>
        </dl>

        <RelatedSources sources={relatedSources} />
      </div>
    </div>
  );
}
