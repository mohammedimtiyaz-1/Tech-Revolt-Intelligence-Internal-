import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  return (
    <IntelligenceListPage
      title="Dashboard"
      description="Reverse-chronological technology intelligence stream"
      searchParams={await searchParams}
    />
  );
}
