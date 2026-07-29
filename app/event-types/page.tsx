import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function EventTypesIndexPage() {
  const eventTypes = await prisma.eventType.findMany({
    select: {
      slug: true,
      label: true,
      _count: { select: { articleEventTypes: true } },
    },
    orderBy: { label: "asc" },
  });

  return (
    <div className="flex flex-col flex-1">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <h1 className="text-[14px] font-semibold">Event Types</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        {eventTypes.map((e) => (
          <Link
            key={e.slug}
            href={`/event-types/${e.slug}`}
            className="flex items-center justify-between px-4 py-2 border-b border-border hover:bg-surface transition-colors duration-100"
          >
            <span className="text-[13px]">{e.label}</span>
            <span className="text-[11px] text-foreground-muted tabular-nums">
              {e._count.articleEventTypes}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
