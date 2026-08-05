import {
  buildExtractSpec,
  type ExtractQuery,
  type ExtractSpec,
  type MigrationExtractOptions,
} from "@nr/wordpress-to-sanity/extract";

const sectionQuery = {
  filter: { taxonomy: "section" },
  select: {
    term: { fields: ["term_id", "name", "slug", "description"] as const },
  },
} satisfies ExtractQuery;

const sectionSpec = {
  query: sectionQuery,
} satisfies ExtractSpec;

export function extract(): MigrationExtractOptions {
  return buildExtractSpec(sectionSpec);
}
