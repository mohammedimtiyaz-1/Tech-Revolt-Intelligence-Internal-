import { timeAgo } from "@/lib/timeAgo";

type RelatedSource = {
  id: string;
  url: string;
  publishedAt: Date;
  publication: { name: string; slug: string };
};

export function RelatedSources({ sources }: { sources: RelatedSource[] }) {
  if (sources.length === 0) return null;

  return (
    <div className="mt-6 border-t border-border pt-4">
      <h2 className="text-[12px] font-semibold text-foreground-muted uppercase tracking-wide">
        Also reported by {sources.length} other {sources.length === 1 ? "source" : "sources"}
      </h2>
      <ul className="mt-2 space-y-1.5">
        {sources.map((s) => (
          <li key={s.id} className="flex items-center justify-between text-[12px]">
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent transition-colors duration-100"
            >
              {s.publication.name}
            </a>
            <span className="text-foreground-muted tabular-nums">{timeAgo(s.publishedAt)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
