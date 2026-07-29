import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function CompanyProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  const { slug } = await params;
  const company = await prisma.tag.findFirst({
    where: { slug, type: "company" },
    select: { name: true },
  });
  if (!company) notFound();

  return (
    <IntelligenceListPage
      title={company.name}
      description="Company profile — accumulated intelligence history"
      searchParams={await searchParams}
      pinnedFilters={{ tagSlug: slug }}
    />
  );
}
