import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function CompaniesIndexPage() {
  const companies = await prisma.tag.findMany({
    where: { type: "company" },
    select: { slug: true, name: true, _count: { select: { articleTags: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex flex-col flex-1">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <h1 className="text-[14px] font-semibold">Companies</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {companies.map((c) => (
          <Link
            key={c.slug}
            href={`/companies/${c.slug}`}
            className="flex items-center justify-between px-4 py-2 border-b border-border hover:bg-surface transition-colors duration-100"
          >
            <span className="text-[13px]">{c.name}</span>
            <span className="text-[11px] text-foreground-muted tabular-nums">{c._count.articleTags}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
