"use client";

import { useT } from "next-i18next/client";

import { getIndexName } from "@nr/algolia/get-index-name";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { SearchResultsFilters } from "@/components/SearchResults/SearchResultsFilters";
import { env } from "@/env";
import { createAlgoliaSearchClient } from "@/lib/content-search/algolia-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";
import { useAlgoliaInsights } from "@/lib/content-search/use-algolia-insights";

const PAGE_SIZE = 10;

export type SearchResultsPageProps = Readonly<{
  indexName?: string;
  /** Injectable for stories/tests; production uses the Algolia client. */
  createSearchClient?: () => ContentSearchClient;
}>;

export const SearchResultsPage = ({
  indexName,
  createSearchClient = createAlgoliaSearchClient,
}: SearchResultsPageProps) => {
  const { t } = useT("content-listing");
  const resolvedIndexName =
    indexName ?? getIndexName("articles", env.NEXT_PUBLIC_SANITY_DATASET);
  const insightsClient = useAlgoliaInsights();

  return (
    <div className="bg-bg-base-primary flex w-full flex-col items-center gap-12 py-12">
      <div className="flex w-full max-w-233.5 flex-col gap-5 px-4 md:px-0">
        <ContentListing
          createSearchClient={createSearchClient}
          indexName={resolvedIndexName}
          hitsPerPage={PAGE_SIZE}
          searchBoxClassName="w-full"
          filtersSlot={<SearchResultsFilters indexName={resolvedIndexName} />}
          noResultsMessage={t("searchResultsEmptyGuidance")}
          insightsClient={insightsClient}
        />
      </div>
    </div>
  );
};

SearchResultsPage.displayName = "SearchResultsPage";
