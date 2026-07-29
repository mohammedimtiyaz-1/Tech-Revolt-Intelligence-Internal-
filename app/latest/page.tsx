import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function LatestIntelligencePage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  return (
    <IntelligenceListPage
      title="Latest Intelligence"
      description="Every collected record, most recent first"
      searchParams={await searchParams}
    />
  );
}
