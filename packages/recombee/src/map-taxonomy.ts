import type {
  SECTION_SYNC_QUERY_RESULT,
  TOPIC_SYNC_QUERY_RESULT,
} from "@nr/sanity/types";
import { buildSectionPath } from "@nr/sanity/lib/urls/build-section-path";
import { buildTopicPath } from "@nr/sanity/lib/urls/build-topic-path";

import { emptyItemValues } from "./item-values";
import type { ItemValues } from "./item-values";
import { orFalse } from "./map-helpers";

// Topic and section are simple taxonomy documents with the same projected
// shape (aside from optional topic parent), so this one mapper serves both.
export type TopicSync = NonNullable<TOPIC_SYNC_QUERY_RESULT>;
export type SectionSync = NonNullable<SECTION_SYNC_QUERY_RESULT>;
export type TaxonomySync = TopicSync | SectionSync;

export type TaxonomyContentType = "topic" | "section";

const buildTaxonomyUrl = (
  taxonomy: TaxonomySync,
  cmsContentType: TaxonomyContentType,
): string | null =>
  cmsContentType === "topic"
    ? buildTopicPath(taxonomy.slug)
    : buildSectionPath(taxonomy.slug);

export const mapTaxonomyToItemValues = (
  taxonomy: TaxonomySync,
  cmsContentType: TaxonomyContentType,
): ItemValues => ({
  ...emptyItemValues(),
  cmsContentType,
  title: taxonomy.title,
  url: buildTaxonomyUrl(taxonomy, cmsContentType),
  bodyText: taxonomy.bodyText,
  // Taxonomy carries no publication date, so recency ranks on creation time.
  published: taxonomy._createdAt,
  // Scenarios filter on "active" == true, so a hidden topic/section drops out
  // of all Recombee-driven recommendations without deleting the catalog item.
  active: !orFalse(taxonomy.hideOnFrontend),
  updatedAt: taxonomy._updatedAt,
});
