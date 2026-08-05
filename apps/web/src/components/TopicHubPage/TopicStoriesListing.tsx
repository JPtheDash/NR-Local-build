"use client";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";

const STORIES_PER_PAGE = 6;

export type TopicStoriesListingProps = Readonly<{
  topicId: string;
  heading: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
}>;

export const TopicStoriesListing = ({
  topicId,
  heading,
  createSearchClient = createApiSearchClient,
}: TopicStoriesListingProps) => (
  <ContentListing
    enableSort
    heading={heading}
    hitsPerPage={STORIES_PER_PAGE}
    indexName={`topic-stories-${topicId}`}
    createSearchClient={() =>
      createSearchClient(
        `/api/content-list/topic/${encodeURIComponent(topicId)}`,
      )
    }
  />
);

TopicStoriesListing.displayName = "TopicStoriesListing";
