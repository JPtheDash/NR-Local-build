import type { FEED_PAGE_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { draftMode } from "next/headers";

import { mapFeedPageConfig } from "@/components/FeedPage/map-feed-page-config";
import type { FeedPageConfig } from "@/components/FeedPage/map-feed-page-config";
import { getFeedPageSettings } from "@/sanity/get-feed-page-settings";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";

export type FeedPageData = Readonly<{
  settings: FEED_PAGE_SETTINGS_QUERY_RESULT;
  config: FeedPageConfig;
}>;

/**
 * Shared server load for the My Feed routes. The Sanity fetch is cached, so the
 * layout and the tab page can both call this without a second round-trip.
 */
export async function getFeedPageData(): Promise<FeedPageData> {
  const { isEnabled: isDraftMode } = await draftMode();
  const fetchOptions: RequestFetchOptions = isDraftMode
    ? await getRequestFetchOptions()
    : { perspective: "published", stega: false };

  const settings = await getFeedPageSettings(fetchOptions);
  return { settings, config: mapFeedPageConfig(settings?.feedPage ?? null) };
}
