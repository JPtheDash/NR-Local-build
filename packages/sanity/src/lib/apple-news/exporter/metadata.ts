import { isHttpUrl } from "@nr/shared/validation";

import type { AnfMetadata } from "./anf-types";
import type {
  AppleNewsArticleInput,
  AppleNewsExportOptions,
  AppleNewsExportSettings,
} from "./input-types";
import type { AnfRegistry } from "./registry";
import { maybeBundle } from "./registry";

export const GENERATOR_IDENTIFIER = "publish-to-apple-news";
export const GENERATOR_NAME = "Publish to Apple News (Sanity)";
export const GENERATOR_VERSION = "1.0.0";

const thumbnailSourceUrl = (
  article: AppleNewsArticleInput,
): string | undefined => {
  if (article.cover === undefined) {
    return undefined;
  }
  return article.cover.provider === "image"
    ? article.cover.url
    : article.cover.stillUrl;
};

export const buildArticleMetadata = ({
  article,
  settings,
  options,
  registry,
}: {
  article: AppleNewsArticleInput;
  settings: AppleNewsExportSettings;
  options?: AppleNewsExportOptions;
  registry: AnfRegistry;
}): AnfMetadata => {
  const thumbnailSource = thumbnailSourceUrl(article);
  // A cover video must be a real URL — a bare Connatix media id (playable on
  // the site, not in Apple News) is omitted rather than emitted as videoURL.
  const videoUrl =
    article.cover?.provider === "video_url" &&
    isHttpUrl(article.cover.url) &&
    options?.suppressVideoURL !== true
      ? article.cover.url
      : undefined;
  return {
    ...(article.excerpt === undefined || article.excerpt === ""
      ? {}
      : { excerpt: article.excerpt }),
    ...(thumbnailSource === undefined || thumbnailSource === ""
      ? {}
      : { thumbnailURL: maybeBundle(thumbnailSource, registry, settings) }),
    ...(article.authors.length === 0 ? {} : { authors: article.authors }),
    ...(article.createdAt === undefined
      ? {}
      : { dateCreated: article.createdAt }),
    ...(article.modifiedAt === undefined
      ? {}
      : { dateModified: article.modifiedAt }),
    ...(article.publishedAt === undefined
      ? {}
      : { datePublished: article.publishedAt }),
    ...(article.canonicalUrl === undefined || article.canonicalUrl === ""
      ? {}
      : { canonicalURL: article.canonicalUrl }),
    generatorIdentifier: GENERATOR_IDENTIFIER,
    generatorName: GENERATOR_NAME,
    generatorVersion: GENERATOR_VERSION,
    ...(videoUrl === undefined ? {} : { videoURL: videoUrl }),
  };
};
