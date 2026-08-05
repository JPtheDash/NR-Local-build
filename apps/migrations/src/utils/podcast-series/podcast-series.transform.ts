import {
  createSanitySlug,
  decodeHtmlEntities,
  deriveDocumentId,
  getTermField,
  getWpTermId,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";

import {
  PODCAST_SERIES_TARGET_CONFIG,
  type PodcastSeriesImportDocument,
} from "@/utils/podcast-series/podcast-series.config";

export function transform(item: WpExtractItem): PodcastSeriesImportDocument {
  const title = getTermField(item, "name");
  if (title === undefined) {
    throw new Error(
      `Podcast series name is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }

  const slugCurrent = getTermField(item, "slug");
  if (slugCurrent === undefined) {
    throw new Error(
      `Podcast series slug is required for WordPress term ID ${String(getWpTermId(item))}`,
    );
  }

  const documentId = deriveDocumentId(
    PODCAST_SERIES_TARGET_CONFIG.documentNamespace,
    slugCurrent,
  );

  const description = getTermField(item, "description");

  return {
    _type: "podcastSeries",
    _id: documentId,
    title: decodeHtmlEntities(title),
    slug: createSanitySlug(slugCurrent),
    status: "active",
    ...(description !== undefined
      ? { description: decodeHtmlEntities(description) }
      : {}),
  };
}
