import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function PersonProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  const { slug } = await params;
  const person = await prisma.tag.findFirst({
    where: { slug, type: "person" },
    select: { name: true },
  });
  if (!person) notFound();

  return (
    <IntelligenceListPage
      title={person.name}
      description="Person profile — accumulated intelligence history"
      searchParams={await searchParams}
      pinnedFilters={{ tagSlug: slug }}
    />
  );
}
