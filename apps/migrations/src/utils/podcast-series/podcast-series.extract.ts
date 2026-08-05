import {
  buildExtractSpec,
  type ExtractQuery,
  type ExtractSpec,
  type MigrationExtractOptions,
} from "@nr/wordpress-to-sanity/extract";

const podcastSeriesQuery = {
  // Podcast series are migrated from the WordPress `series` taxonomy.
  filter: { taxonomy: "series" },
  select: {
    term: { fields: ["term_id", "name", "slug", "description"] as const },
  },
} satisfies ExtractQuery;

const podcastSeriesSpec = {
  query: podcastSeriesQuery,
} satisfies ExtractSpec;

export function extract(): MigrationExtractOptions {
  return buildExtractSpec(podcastSeriesSpec);
}
