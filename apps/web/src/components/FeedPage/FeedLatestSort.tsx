"use client";

import { useInstantSearch, useSortBy } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { SearchPerformedTracker } from "@/components/SearchResults/SearchPerformedTracker";
import { SearchSortDropdown } from "@/components/SearchResults/SearchSortDropdown";

export type FeedLatestSortProps = Readonly<{
  indexName: string;
}>;

/**
 * The Latest tab's only refinement: newest/oldest via the date replicas. Also
 * hosts the invisible search tracker the search page mounts in its filters.
 */
export const FeedLatestSort = ({ indexName }: FeedLatestSortProps) => {
  const { t } = useT("content-listing");
  const { results, indexUiState, status } = useInstantSearch();
  const { currentRefinement, options, refine } = useSortBy({
    items: [
      { value: `${indexName}_date_desc`, label: t("sortByNewest") },
      { value: `${indexName}_date_asc`, label: t("sortByOldest") },
    ],
  });
  const isAwaitingFirstResults =
    (status === "loading" || status === "stalled") && results.nbHits === 0;

  return (
    <>
      <SearchPerformedTracker
        query={indexUiState.query ?? ""}
        resultCount={results.nbHits}
        isLoading={isAwaitingFirstResults}
      />
      <SearchSortDropdown
        options={options}
        value={currentRefinement}
        onChange={refine}
        compactTrigger
      />
    </>
  );
};

FeedLatestSort.displayName = "FeedLatestSort";
