import {
  createSanitySlug,
  decodeHtmlEntities,
  deriveDocumentId,
  getTermField,
  getWpTermId,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";

import {
  MAGAZINE_SECTION_TARGET_CONFIG,
  type MagazineSectionImportDocument,
} from "@/utils/magazine-section/magazine-section.config";

export function transform(item: WpExtractItem): MagazineSectionImportDocument {
  const title = getTermField(item, "name");
  if (title === undefined) {
    throw new Error(
      `Magazine section name is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }

  const slugCurrent = getTermField(item, "slug");
  if (slugCurrent === undefined) {
    throw new Error(
      `Magazine section slug is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }

  const documentId = deriveDocumentId(
    MAGAZINE_SECTION_TARGET_CONFIG.documentNamespace,
    slugCurrent,
  );

  const description = getTermField(item, "description");

  return {
    _type: "magazineSection",
    _id: documentId,
    title: decodeHtmlEntities(title),
    slug: createSanitySlug(slugCurrent),
    ...(description !== undefined
      ? { description: decodeHtmlEntities(description) }
      : {}),
  };
}
