"use client";

import type { ReactNode } from "react";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import type { ContentListingInlineSlot } from "@/components/ContentListing/ContentListingResults";
import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";

const STORIES_PER_PAGE = 6;

// The mobile frame breaks the rail into the list rather than stacking it: the
// newsletter sits after the second story and the advertisement after the
// fourth.
const NEWSLETTER_AFTER_INDEX = 1;
const ADVERTISEMENT_AFTER_INDEX = 3;

export type TagStoriesListingProps = Readonly<{
  slug: string;
  heading: string;
  /** Rendered inline on mobile only; the rail carries the desktop versions. */
  inlineNewsletter?: ReactNode;
  inlineAdvertisement: ReactNode;
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
}>;

const buildInlineSlots = (
  newsletter: ReactNode,
  advertisement: ReactNode,
): ContentListingInlineSlot[] => [
  ...(newsletter == null
    ? []
    : [{ afterIndex: NEWSLETTER_AFTER_INDEX, content: newsletter }]),
  { afterIndex: ADVERTISEMENT_AFTER_INDEX, content: advertisement },
];

export const TagStoriesListing = ({
  slug,
  heading,
  inlineNewsletter,
  inlineAdvertisement,
  createSearchClient = createApiSearchClient,
}: TagStoriesListingProps) => (
  <ContentListing
    enableSort
    heading={heading}
    hitsPerPage={STORIES_PER_PAGE}
    indexName={`tag-stories-${slug}`}
    inlineSlots={buildInlineSlots(inlineNewsletter, inlineAdvertisement)}
    createSearchClient={() =>
      createSearchClient(`/api/content-list/tag/${encodeURIComponent(slug)}`)
    }
  />
);

TagStoriesListing.displayName = "TagStoriesListing";
