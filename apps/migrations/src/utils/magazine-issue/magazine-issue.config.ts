import type { MagazineIssue } from "@nr/sanity/types";
import type { SanityImportImage } from "@nr/wordpress-to-sanity/transform";

export const MAGAZINE_ISSUE_TARGET_CONFIG = {
  documentNamespace: "national-review.magazine-issue",
  articleNamespace: "national-review.article",
} as const;

// Cover image differs only in the asset representation (uploaded by URL).
export type MagazineIssueCoverImageImport = Omit<
  NonNullable<MagazineIssue["coverImage"]>,
  "image"
> & {
  image: SanityImportImage;
};

// NDJSON import shape: generated schema type minus server-managed fields.
export type MagazineIssueImportDocument = Omit<
  MagazineIssue,
  "_createdAt" | "_updatedAt" | "_rev" | "coverImage"
> & {
  coverImage?: MagazineIssueCoverImageImport;
};
