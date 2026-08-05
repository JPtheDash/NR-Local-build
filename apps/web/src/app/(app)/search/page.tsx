import type { Metadata } from "next";

import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { SearchResultsPage } from "@/components/SearchResults/SearchResultsPage";

export const metadata: Metadata = {
  title: "Search Results",
};

export default function SearchPage() {
  return (
    <>
      <GlobalNavigation variant="overlay" />
      <main className="pt-global-nav">
        <SearchResultsPage />
      </main>
    </>
  );
}
