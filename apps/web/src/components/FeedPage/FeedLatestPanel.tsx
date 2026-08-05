"use client";

import { useT } from "next-i18next/client";

import { getIndexName } from "@nr/algolia/get-index-name";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { FeedLatestSort } from "@/components/FeedPage/FeedLatestSort";
import { env } from "@/env";
import { createAlgoliaSearchClient } from "@/lib/content-search/algolia-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";
import { useAlgoliaInsights } from "@/lib/content-search/use-algolia-insights";

const PAGE_SIZE = 40;

export type FeedLatestPanelProps = Readonly<{
  indexName?: string;
  /** Injectable for stories/tests; production uses the Algolia client. */
  createSearchClient?: () => ContentSearchClient;
}>;

/**
 * The Latest tab: the same Algolia-backed list the search results page renders,
 * opened on the date-sorted replica so it reads newest-first before any query.
 */
export const FeedLatestPanel = ({
  indexName,
  createSearchClient = createAlgoliaSearchClient,
}: FeedLatestPanelProps) => {
  const { t } = useT("content-listing");
  const resolvedIndexName =
    indexName ?? getIndexName("articles", env.NEXT_PUBLIC_SANITY_DATASET);
  const insightsClient = useAlgoliaInsights();

  return (
    <ContentListing
      createSearchClient={createSearchClient}
      indexName={resolvedIndexName}
      initialSortIndexName={`${resolvedIndexName}_date_desc`}
      hitsPerPage={PAGE_SIZE}
      searchRowSlot={<FeedLatestSort indexName={resolvedIndexName} />}
      noResultsMessage={t("searchResultsEmptyGuidance")}
      insightsClient={insightsClient}
    />
  );
};

FeedLatestPanel.displayName = "FeedLatestPanel";
