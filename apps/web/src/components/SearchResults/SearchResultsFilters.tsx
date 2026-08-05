"use client";

import { useInstantSearch, useRefinementList } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { SearchAuthorFilter } from "@/components/SearchResults/SearchAuthorFilter";
import { SearchAuthorsSection } from "@/components/SearchResults/SearchAuthorsSection";
import { SearchContentTypeFilter } from "@/components/SearchResults/SearchContentTypeFilter";
import { SearchDateFilter } from "@/components/SearchResults/SearchDateFilter";
import { SearchPerformedTracker } from "@/components/SearchResults/SearchPerformedTracker";
import { SearchRecommendedTopics } from "@/components/SearchResults/SearchRecommendedTopics";
import { SearchResultsSummary } from "@/components/SearchResults/SearchResultsSummary";
import { SearchSort } from "@/components/SearchResults/SearchSort";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { Skeleton } from "@/components/ui/skeleton/skeleton";

export type SearchResultsFiltersProps = Readonly<{
  indexName: string;
  /** Overrides the results heading; the feed supplies its Sanity-configured one. */
  storiesHeading?: string;
}>;

export const SearchResultsFilters = ({
  indexName,
  storiesHeading,
}: SearchResultsFiltersProps) => {
  const { t } = useT("content-listing");
  const { results, indexUiState, status } = useInstantSearch();
  // react-instantsearch keeps the prior results during a follow-up search, so
  // `nbHits === 0` mid-load only happens before the very first response — the
  // one moment "Showing 0 Results" would flash a wrong number.
  const isAwaitingFirstResults =
    (status === "loading" || status === "stalled") && results.nbHits === 0;
  // Same facet subscription SearchAuthorsSection reads internally — checked
  // here too so the surrounding divider can be skipped when there's nothing
  // to show, rather than leaving an empty gap between two separators.
  const { items: authorItems } = useRefinementList({
    attribute: "authorIds",
    operator: "or",
    sortBy: ["count:desc", "name:asc"],
  });
  // Reuses isAwaitingFirstResults (keyed off nbHits) rather than raw status:
  // status can still read "stalled" for a render after nbHits has already
  // updated, which left the authors skeleton stuck on screen after the
  // summary had already resolved.
  const hasAuthorsToShow = authorItems.length > 0 || isAwaitingFirstResults;

  return (
    <>
      <SearchPerformedTracker
        query={indexUiState.query ?? ""}
        resultCount={results.nbHits}
        isLoading={isAwaitingFirstResults}
      />
      <div className="flex w-full flex-col items-start gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        {isAwaitingFirstResults ? (
          <Skeleton
            className="h-4 w-40"
            data-testid="search-summary-skeleton"
          />
        ) : (
          <SearchResultsSummary
            query={indexUiState.query}
            resultCount={results.nbHits}
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <SearchAuthorFilter />
          <SearchContentTypeFilter />
          <SearchDateFilter />
          <SearchSort indexName={indexName} />
        </div>
      </div>
      <Separator />
      <SearchRecommendedTopics />
      {hasAuthorsToShow && (
        <>
          <SearchAuthorsSection />
          <Separator />
        </>
      )}
      <SectionHeader size="md" label={storiesHeading ?? t("storiesHeading")} />
    </>
  );
};

SearchResultsFilters.displayName = "SearchResultsFilters";
