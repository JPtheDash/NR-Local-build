import type {
  PODCAST_SERIES_SYNC_QUERY_RESULT,
  VIDEO_SERIES_SYNC_QUERY_RESULT,
} from "@nr/sanity/types";

import { bylineAuthorIds, peopleToBylines } from "./bylines";
import { emptyItemValues } from "./item-values";
import type { ItemValues } from "./item-values";
import { compact } from "./map-helpers";

// Video and podcast series share sharedSeriesFields, so their sync queries
// project the same shape and this one mapper serves both.
export type SeriesSync = NonNullable<
  VIDEO_SERIES_SYNC_QUERY_RESULT | PODCAST_SERIES_SYNC_QUERY_RESULT
>;

export type SeriesContentType = "videoSeries" | "podcastSeries";

// Relative on purpose: consumers resolve against whichever host serves them.
const buildUrl = (cmsContentType: SeriesContentType, slug: string | null) => {
  if (!slug) {
    return null;
  }
  const prefix =
    cmsContentType === "videoSeries" ? "/video-series" : "/podcast-series";
  return `${prefix}/${slug}`;
};

export const mapSeriesToItemValues = (
  series: SeriesSync,
  cmsContentType: SeriesContentType,
): ItemValues => {
  // Hosts are the people responsible, so they populate the shared author signal.
  const bylines = peopleToBylines(series.hosts);

  return {
    ...emptyItemValues(),
    cmsContentType,
    title: series.title,
    url: buildUrl(cmsContentType, series.slug),
    image: series.imageUrl,
    topics: compact(series.topics),
    authors: bylineAuthorIds(bylines),
    bylines: JSON.stringify(bylines),
    bodyText: series.bodyText,
    // Undated series still rank in recency scenarios via their creation time.
    published: series.launchDate ?? series._createdAt,
    seriesStatus: series.status,
    // Archived series stay in Recombee for model training but drop out of
    // active-filtered scenarios.
    active: series.status === "active",
    updatedAt: series._updatedAt,
  };
};
