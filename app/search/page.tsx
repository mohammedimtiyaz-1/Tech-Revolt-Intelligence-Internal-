import { IntelligenceListPage, type SearchParamsInput } from "@/components/stream/IntelligenceListPage";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  return (
    <IntelligenceListPage
      title="Search"
      description="Search headline, company, person, country, technology, publication, category, or keyword"
      searchParams={await searchParams}
      showKeyword
    />
  );
}
