import {
  buildExtractSpec,
  type ExtractQuery,
  type ExtractSpec,
  type MigrationExtractOptions,
} from "@nr/wordpress-to-sanity/extract";

const magazineSectionQuery = {
  // Magazine sections are migrated from the WordPress `table-of-contents` taxonomy.
  filter: { taxonomy: "table-of-contents" },
  select: {
    term: { fields: ["term_id", "name", "slug", "description"] as const },
  },
} satisfies ExtractQuery;

const magazineSectionSpec = {
  query: magazineSectionQuery,
} satisfies ExtractSpec;

export function extract(): MigrationExtractOptions {
  return buildExtractSpec(magazineSectionSpec);
}
