import type { PortableTextBlock } from "@sanity/types";
import type { Person } from "@nr/sanity/types";
import type { SanityImportImage } from "@nr/wordpress-to-sanity/transform";

export const AUTHOR_TARGET_CONFIG = {
  documentNamespace: "national-review.person",
} as const;

// NDJSON import shape: generated schema type minus server-managed fields,
// overriding only fields whose import representation differs.
export type PersonImportDocument = Omit<
  Person,
  "_createdAt" | "_updatedAt" | "_rev" | "headshot" | "shortBio" | "bio"
> & {
  headshot?: SanityImportImage;
  shortBio?: PortableTextBlock[];
  bio?: PortableTextBlock[];
};
