import type { FEED_PAGE_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { FEED_PAGE_SETTINGS_QUERY } from "@nr/sanity/queries";

import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

/** Cached Sanity fetch for the My Feed page config + Recombee feature flags. */
export async function getFeedPageSettings({
  perspective,
  stega,
}: RequestFetchOptions): Promise<FEED_PAGE_SETTINGS_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: FEED_PAGE_SETTINGS_QUERY,
    perspective,
    stega,
  });

  return data;
}

/** Route-handler variant: always published content, never stega-encoded. */
export async function getPublishedFeedPageSettings(): Promise<FEED_PAGE_SETTINGS_QUERY_RESULT> {
  return getFeedPageSettings({ perspective: "published", stega: false });
}
