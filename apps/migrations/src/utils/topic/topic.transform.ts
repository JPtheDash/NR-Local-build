import {
  createSanitySlug,
  decodeHtmlEntities,
  getTermField,
  getWpTermId,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";

import {
  deprecatedCategoryOldNames,
  legacyTopicDocumentId,
  normalizeTermName,
  sectionFallbackTopicTitleByOldCategoryName,
  slugify,
  topicDocumentId,
  topicRowByOldCategoryName,
  type TopicMappingRow,
} from "@/utils/taxonomy-mapping/taxonomy-mapping";
import type { TopicImportDocument } from "@/utils/topic/topic.config";

export function topicDocumentFromRow(
  row: TopicMappingRow,
): TopicImportDocument {
  return {
    _type: "topic",
    _id: topicDocumentId(row.newTitle),
    title: row.newTitle,
    slug: createSanitySlug(slugify(row.newTitle)),
    ...(row.level === "L2" && row.parentTitle !== null
      ? {
          parent: {
            _type: "reference" as const,
            _ref: topicDocumentId(row.parentTitle),
          },
        }
      : {}),
  };
}

function topicSlugFromItem(item: WpExtractItem): string {
  const slug = getTermField(item, "slug");
  if (slug === undefined) {
    throw new Error(
      `Topic slug is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }
  return slug;
}

// A legacy category with no row in the mapping doc at all (and not
// explicitly deprecated) is migrated as-is, exactly like the pre-migration
// 1:1 passthrough — flat, no `parent`, keyed by its own WordPress slug.
function legacyTopicDocumentFromItem(
  item: WpExtractItem,
  name: string,
): TopicImportDocument {
  const slugCurrent = topicSlugFromItem(item);
  const description = getTermField(item, "description");
  return {
    _type: "topic",
    _id: legacyTopicDocumentId(slugCurrent),
    title: decodeHtmlEntities(name),
    slug: createSanitySlug(slugCurrent),
    ...(description !== undefined
      ? { description: decodeHtmlEntities(description) }
      : {}),
  };
}

export function transform(item: WpExtractItem): TopicImportDocument | null {
  const name = getTermField(item, "name");
  if (name === undefined) {
    throw new Error(
      `Topic name is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }

  const normalized = normalizeTermName(decodeHtmlEntities(name));
  const row = topicRowByOldCategoryName.get(normalized);
  if (row !== undefined) {
    return topicDocumentFromRow(row);
  }

  // Explicitly deprecated categories are dropped rather than migrated as-is.
  // Categories the doc promotes to a *section* are also skipped here — they
  // already have a home (see `section.transform.ts`), just not as a topic.
  if (
    deprecatedCategoryOldNames.has(normalized) ||
    sectionFallbackTopicTitleByOldCategoryName.has(normalized)
  ) {
    return null;
  }

  return legacyTopicDocumentFromItem(item, name);
}
