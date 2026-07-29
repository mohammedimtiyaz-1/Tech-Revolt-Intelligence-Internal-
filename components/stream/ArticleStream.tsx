"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArticleRow } from "@/components/stream/ArticleRow";
import { EmptyState } from "@/components/common/EmptyState";
import type { ArticleCursor, ArticleListItem } from "@/lib/articleQuery";

export function ArticleStream({
  initialArticles,
  initialCursor,
  queryString,
  emptyTitle = "No intelligence records match these filters",
  emptyDescription = "Try widening the date range or clearing a filter.",
}: {
  initialArticles: ArticleListItem[];
  initialCursor: ArticleCursor | null;
  /** Base query string (without cursor) used to fetch more pages from /api/articles. */
  queryString: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (!cursor || loading) return;
    setLoading(true);
    try {
      const params = new URLSearchParams(queryString);
      params.set("cursor", `${cursor.publishedAt}|${cursor.id}`);
      const res = await fetch(`/api/articles?${params.toString()}`);
      const data = await res.json();
      setArticles((prev) => [...prev, ...data.articles]);
      setCursor(data.nextCursor);
    } finally {
      setLoading(false);
    }
  }, [cursor, loading, queryString]);

  useEffect(() => {
    if (!cursor) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cursor, loadMore]);

  if (articles.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div>
      {articles.map((article) => (
        <ArticleRow key={article.id} article={article} />
      ))}
      <div ref={sentinelRef} className="h-10 flex items-center justify-center">
        {loading ? <span className="text-[11px] text-foreground-muted">Loading more…</span> : null}
      </div>
    </div>
  );
}
