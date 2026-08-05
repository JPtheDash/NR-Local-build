"use client";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { expandArticleBodyAction } from "@/components/ExpandableArticleListCard/expand-article-body-action";
import type { ExpandableHubScope } from "@/components/ExpandableHubPage/map-expandable-hub";
import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";

const STORIES_PER_PAGE = 6;

export type ExpandableStoriesListingProps = Readonly<{
  scope: ExpandableHubScope;
  heading: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
}>;

export const ExpandableStoriesListing = ({
  scope,
  heading,
  createSearchClient = createApiSearchClient,
}: ExpandableStoriesListingProps) => (
  <ContentListing
    enableSort
    cardVariant="expandable"
    expandAction={expandArticleBodyAction}
    heading={heading}
    hitsPerPage={STORIES_PER_PAGE}
    indexName={`expandable-${scope.type}-stories-${scope.id}`}
    createSearchClient={() =>
      createSearchClient(
        `/api/content-list/${scope.type}/${encodeURIComponent(scope.id)}`,
      )
    }
  />
);

ExpandableStoriesListing.displayName = "ExpandableStoriesListing";
