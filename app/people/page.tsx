import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function PeopleIndexPage() {
  const people = await prisma.tag.findMany({
    where: { type: "person" },
    select: { slug: true, name: true, _count: { select: { articleTags: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex flex-col flex-1">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <h1 className="text-[14px] font-semibold">People</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {people.map((p) => (
          <Link
            key={p.slug}
            href={`/people/${p.slug}`}
            className="flex items-center justify-between px-4 py-2 border-b border-border hover:bg-surface transition-colors duration-100"
          >
            <span className="text-[13px]">{p.name}</span>
            <span className="text-[11px] text-foreground-muted tabular-nums">{p._count.articleTags}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
