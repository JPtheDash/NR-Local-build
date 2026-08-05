import {
  createSanitySlug,
  decodeHtmlEntities,
  getTermField,
  getWpTermId,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";

import {
  deprecatedSectionOldNames,
  legacySectionDocumentId,
  normalizeTermName,
  sectionDocumentId,
  sectionRowByOldSectionName,
  slugify,
  type SectionMappingRow,
} from "@/utils/taxonomy-mapping/taxonomy-mapping";
import type { SectionImportDocument } from "@/utils/section/section.config";

export function sectionDocumentFromRow(
  row: SectionMappingRow,
): SectionImportDocument {
  if (row.newTitle === null) {
    throw new Error(
      `Cannot build a section document from a deprecated mapping row (old name: ${String(row.oldName)})`,
    );
  }
  return {
    _type: "section",
    _id: sectionDocumentId(row.newTitle),
    title: row.newTitle,
    slug: createSanitySlug(slugify(row.newTitle)),
  };
}

function sectionSlugFromItem(item: WpExtractItem): string {
  const slug = getTermField(item, "slug");
  if (slug === undefined) {
    throw new Error(
      `Section slug is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }
  return slug;
}

// A legacy section with no row in the mapping doc at all (and not explicitly
// deprecated) is migrated as-is, exactly like the pre-migration 1:1
// passthrough, keyed by its own WordPress slug.
function legacySectionDocumentFromItem(
  item: WpExtractItem,
  name: string,
): SectionImportDocument {
  const slugCurrent = sectionSlugFromItem(item);
  const description = getTermField(item, "description");
  return {
    _type: "section",
    _id: legacySectionDocumentId(slugCurrent),
    title: decodeHtmlEntities(name),
    slug: createSanitySlug(slugCurrent),
    ...(description !== undefined
      ? { description: decodeHtmlEntities(description) }
      : {}),
  };
}

export function transform(item: WpExtractItem): SectionImportDocument | null {
  const name = getTermField(item, "name");
  if (name === undefined) {
    throw new Error(
      `Section name is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }

  const normalized = normalizeTermName(decodeHtmlEntities(name));
  const row = sectionRowByOldSectionName.get(normalized);
  if (row !== undefined) {
    return sectionDocumentFromRow(row);
  }

  // Explicitly deprecated sections are dropped rather than migrated as-is;
  // affected articles fall back to "News" — see `article.transform.ts`.
  if (deprecatedSectionOldNames.has(normalized)) {
    return null;
  }

  return legacySectionDocumentFromItem(item, name);
}
