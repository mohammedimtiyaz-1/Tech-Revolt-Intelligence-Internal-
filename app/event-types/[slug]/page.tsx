import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function EventTypeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  const { slug } = await params;
  const eventType = await prisma.eventType.findUnique({ where: { slug }, select: { label: true } });
  if (!eventType) notFound();

  return (
    <IntelligenceListPage
      title={eventType.label}
      description="Event type — what happened"
      searchParams={await searchParams}
      pinnedFilters={{ eventTypeSlugs: [slug] }}
    />
  );
}
