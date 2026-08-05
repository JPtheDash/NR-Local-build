import {
  buildExtractSpec,
  type ExtractQuery,
  type ExtractSpec,
  type MigrationExtractOptions,
} from "@nr/wordpress-to-sanity/extract";

const topicQuery = {
  // Topics are migrated from the WordPress `category` taxonomy.
  filter: { taxonomy: "category" },
  select: {
    term: { fields: ["term_id", "name", "slug", "description"] as const },
  },
} satisfies ExtractQuery;

const topicSpec = {
  query: topicQuery,
} satisfies ExtractSpec;

export function extract(): MigrationExtractOptions {
  return buildExtractSpec(topicSpec);
}
