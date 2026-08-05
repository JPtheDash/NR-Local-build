import type { PodcastSeries } from "@nr/sanity/types";

export const PODCAST_SERIES_TARGET_CONFIG = {
  documentNamespace: "national-review.podcast-series",
} as const;

// NDJSON import shape: generated schema type minus server-managed fields.
export type PodcastSeriesImportDocument = Omit<
  PodcastSeries,
  "_createdAt" | "_updatedAt" | "_rev"
>;
