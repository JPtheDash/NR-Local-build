"use client";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";

const STORIES_PER_PAGE = 6;

export type AuthorStoriesListingProps = Readonly<{
  authorId: string;
  heading: string;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
}>;

export const AuthorStoriesListing = ({
  authorId,
  heading,
  createSearchClient = createApiSearchClient,
}: AuthorStoriesListingProps) => (
  <ContentListing
    createSearchClient={() =>
      createSearchClient(
        `/api/content-list/author/${encodeURIComponent(authorId)}`,
      )
    }
    indexName={`author-stories-${authorId}`}
    heading={heading}
    hitsPerPage={STORIES_PER_PAGE}
  />
);

AuthorStoriesListing.displayName = "AuthorStoriesListing";

AuthorStoriesListing.displayName = "AuthorStoriesListing";
