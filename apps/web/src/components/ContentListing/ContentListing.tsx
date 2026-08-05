"use client";

import { useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Configure, InstantSearch } from "react-instantsearch";
import type { InsightsClient } from "search-insights";

import { ContentListingResults } from "@/components/ContentListing/ContentListingResults";
import type {
  ContentListingCardVariant,
  ContentListingInlineSlot,
} from "@/components/ContentListing/ContentListingResults";
import type { ExpandArticleBodyAction } from "@/components/ExpandableArticleListCard/ExpandableArticleListCard";
import { ContentListingSearchBox } from "@/components/ContentListing/ContentListingSearchBox";
import { ContentListingSkeleton } from "@/components/ContentListing/ContentListingSkeleton";
import { ContentListingSort } from "@/components/ContentListing/ContentListingSort";
import { useSearchSession } from "@/components/ContentListing/use-search-session";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import type { ContentListSort } from "@/lib/content-list/request-schema";
import type { ContentSearchClient } from "@/lib/content-search/types";

export type ContentListingProps = Readonly<{
  /** Built lazily, once the search session commits — never during prerender,
   * where e.g. an unset Algolia `appId` would throw. */
  createSearchClient: () => ContentSearchClient;
  /** Logical source name — Algolia index name for Algolia-backed pages. */
  indexName: string;
  /** Omit when the caller renders its own heading (e.g. above filters). */
  heading?: string;
  hitsPerPage?: number;
  searchPlaceholder?: string;
  searchBoxClassName?: string;
  /** Extra content (filters, facets) rendered between the search box and the results. */
  filtersSlot?: ReactNode;
  /** Content rendered right-aligned on the search box's row at every breakpoint. */
  searchRowSlot?: ReactNode;
  /** Overrides the "no results for your search" copy; falls back to `emptySearch`. */
  noResultsMessage?: string;
  /** Drop rows the visitor has unsaved since load (the Saved Articles list). */
  hideUnsavedArticles?: boolean;
  /** Adds a Newest/Oldest control; the backend must honour a `sort` param. */
  enableSort?: boolean;
  /** Algolia replica index the list opens on, e.g. a date-sorted one. Needs a
   * SortBy widget (`SearchSort`) mounted for InstantSearch to honour it. */
  initialSortIndexName?: string;
  /** Content interleaved between rows — the tag hub's mobile rail placement. */
  inlineSlots?: readonly ContentListingInlineSlot[];
  /** "expandable" rows open the full (paywall-gated) article body in place. */
  cardVariant?: ContentListingCardVariant;
  /** Required by the "expandable" variant; rows fall back to the default card without it. */
  expandAction?: ExpandArticleBodyAction;
  /** Enables Algolia click Insights (queryID + `clickAnalytics`) when provided. */
  insightsClient?: InsightsClient;
}>;

/**
 * InstantSearch forwards every Configure param to the search client, but types
 * them as Algolia's own — `sort` is ours, so it rides along under an assertion.
 */
const buildSearchParameters = (
  hitsPerPage: number,
  sort: ContentListSort | false,
  clickAnalytics: boolean,
): ComponentProps<typeof Configure> => ({
  hitsPerPage,
  ...(sort === false ? {} : { sort }),
  ...(clickAnalytics ? { clickAnalytics: true } : {}),
});

/**
 * The shared searchable content list: section header, search box,
 * hairline-separated article rows, and an infinite-scroll Load More.
 * Backend-agnostic — pass an Algolia client, or an internal content-list
 * route adapter from `createApiSearchClient`.
 */
export const ContentListing = ({
  createSearchClient,
  indexName,
  heading,
  hitsPerPage = 40,
  searchPlaceholder,
  searchBoxClassName,
  filtersSlot,
  searchRowSlot,
  noResultsMessage,
  hideUnsavedArticles = false,
  enableSort = false,
  initialSortIndexName,
  inlineSlots,
  cardVariant,
  expandAction,
  insightsClient,
}: ContentListingProps) => {
  const session = useSearchSession();
  const searchClientRef = useRef<ContentSearchClient | null>(null);
  const [sort, setSort] = useState<ContentListSort>("newest");

  if (session == null) {
    return (
      <section className="flex flex-col gap-6">
        {heading && (
          <>
            <SectionHeader size="md" label={heading} />
            <Separator />
          </>
        )}
        <ContentListingSkeleton />
      </section>
    );
  }

  searchClientRef.current ??= createSearchClient();
  // eslint-disable-next-line react-hooks/refs -- written exactly once, so this render-time read is stable
  const searchClient = searchClientRef.current;

  return (
    <InstantSearch
      key={session.epoch}
      searchClient={searchClient}
      indexName={indexName}
      insights={insightsClient ? { insightsClient } : undefined}
      initialUiState={{
        [indexName]: {
          query: session.initialQuery,
          ...(initialSortIndexName ? { sortBy: initialSortIndexName } : {}),
        },
      }}
      future={{ preserveSharedStateOnUnmount: true }}
    >
      <Configure
        {...buildSearchParameters(
          hitsPerPage,
          enableSort && sort,
          Boolean(insightsClient),
        )}
      />
      <section className="flex flex-col gap-6">
        {heading && <SectionHeader size="md" label={heading} />}
        <div
          className={cn(
            "flex gap-4",
            searchRowSlot
              ? "flex-row items-center justify-between"
              : "flex-col md:flex-row md:items-center md:justify-between",
          )}
        >
          <ContentListingSearchBox
            className={searchBoxClassName}
            placeholder={searchPlaceholder}
          />
          {searchRowSlot}
          {enableSort ? (
            <ContentListingSort onChange={setSort} value={sort} />
          ) : null}
        </div>
        {filtersSlot}
        <Separator />
        <ContentListingResults
          hideUnsavedArticles={hideUnsavedArticles}
          noResultsMessage={noResultsMessage}
          inlineSlots={inlineSlots}
          cardVariant={cardVariant}
          expandAction={expandAction}
        />
      </section>
    </InstantSearch>
  );
};

ContentListing.displayName = "ContentListing";
