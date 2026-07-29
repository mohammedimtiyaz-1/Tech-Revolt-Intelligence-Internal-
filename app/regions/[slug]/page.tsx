import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function RegionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  const { slug } = await params;
  const region = await prisma.region.findUnique({ where: { slug }, select: { label: true } });
  if (!region) notFound();

  return (
    <IntelligenceListPage
      title={region.label}
      description="Geography"
      searchParams={await searchParams}
      pinnedFilters={{ regionSlug: slug }}
    />
  );
}
