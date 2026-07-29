import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug }, select: { label: true } });
  if (!category) notFound();

  return (
    <IntelligenceListPage
      title={category.label}
      description="Technology domain"
      searchParams={await searchParams}
      pinnedFilters={{ categorySlugs: [slug] }}
    />
  );
}
