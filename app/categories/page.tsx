import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function CategoriesIndexPage() {
  const categories = await prisma.category.findMany({
    select: {
      slug: true,
      label: true,
      _count: { select: { articleCategories: true } },
    },
    orderBy: { label: "asc" },
  });

  return (
    <div className="flex flex-col flex-1">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <h1 className="text-[14px] font-semibold">Categories</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/categories/${c.slug}`}
            className="flex items-center justify-between px-4 py-2 border-b border-border hover:bg-surface transition-colors duration-100"
          >
            <span className="text-[13px]">{c.label}</span>
            <span className="text-[11px] text-foreground-muted tabular-nums">
              {c._count.articleCategories}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
