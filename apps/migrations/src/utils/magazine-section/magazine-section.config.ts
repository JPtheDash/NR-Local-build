import type { MagazineSection } from "@nr/sanity/types";

export const MAGAZINE_SECTION_TARGET_CONFIG = {
  documentNamespace: "national-review.magazine-section",
} as const;

// NDJSON import shape: generated schema type minus server-managed fields.
export type MagazineSectionImportDocument = Omit<
  MagazineSection,
  "_createdAt" | "_updatedAt" | "_rev"
>;
