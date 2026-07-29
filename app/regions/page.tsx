import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function RegionsIndexPage() {
  const regions = await prisma.region.findMany({
    select: {
      slug: true,
      label: true,
      _count: { select: { articles: true } },
      countries: { select: { slug: true, label: true } },
    },
    orderBy: { label: "asc" },
  });

  return (
    <div className="flex flex-col flex-1">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <h1 className="text-[14px] font-semibold">Regions</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {regions.map((r) => (
          <div key={r.slug} className="px-4 py-2.5 border-b border-border hover:bg-surface transition-colors duration-100">
            <Link href={`/regions/${r.slug}`} className="flex items-center justify-between">
              <span className="text-[13px]">{r.label}</span>
              <span className="text-[11px] text-foreground-muted tabular-nums">{r._count.articles}</span>
            </Link>
            {r.countries.length > 0 ? (
              <p className="mt-1 text-[11px] text-foreground-muted">
                {r.countries.map((c) => c.label).join(", ")}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
