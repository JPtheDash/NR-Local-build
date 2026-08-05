"use client";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";

const STORIES_PER_PAGE = 6;

export type SectionStoriesListingProps = Readonly<{
  sectionId: string;
  heading: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
}>;

export const SectionStoriesListing = ({
  sectionId,
  heading,
  createSearchClient = createApiSearchClient,
}: SectionStoriesListingProps) => (
  <ContentListing
    enableSort
    createSearchClient={() =>
      createSearchClient(
        `/api/content-list/section/${encodeURIComponent(sectionId)}`,
      )
    }
    indexName={`section-stories-${sectionId}`}
    heading={heading}
    hitsPerPage={STORIES_PER_PAGE}
  />
);

SectionStoriesListing.displayName = "SectionStoriesListing";
