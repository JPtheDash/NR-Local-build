import type { Section } from "@nr/sanity/types";

export const SECTION_TARGET_CONFIG = {
  documentNamespace: "national-review.section",
} as const;

// NDJSON import shape: generated schema type minus server-managed fields.
export type SectionImportDocument = Omit<
  Section,
  "_createdAt" | "_updatedAt" | "_rev"
>;
