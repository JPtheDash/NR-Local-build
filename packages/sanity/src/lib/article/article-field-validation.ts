import { isPortableTextSpan, isPortableTextTextBlock } from "sanity";

import { isSlowArticleTemplate } from "./article-field-visibility";
import {
  isMediaArticle,
  isPodcastArticle,
  isStandardArticle,
  isVideoArticle,
} from "./article-type-guards";

const blockHasText = (block: unknown): boolean =>
  isPortableTextTextBlock(block) &&
  block.children.some(
    (child) => isPortableTextSpan(child) && child.text.trim().length > 0,
  );

// A dek field is Portable Text, so an empty array is still truthy — check for
// actual text content rather than relying on the value being falsy.
const fieldHasContent = (value: unknown): boolean => {
  if (typeof value === "string") {
    return value.trim().length > 0;
  }
  return Array.isArray(value) && value.some(blockHasText);
};

const standardArticleRequiredValidation = (
  document: unknown,
  value: unknown,
  errorMessage: string,
): true | string => {
  if (!isStandardArticle(document)) {
    return true;
  }

  return value ? true : errorMessage;
};

export const heroImageRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  const fieldIsVisible =
    isVideoArticle(document) || isStandardArticle(document);
  if (!fieldIsVisible || !isSlowArticleTemplate(document)) {
    return true;
  }

  const image = (value as { image?: unknown } | undefined)?.image;
  return image ? true : "Image is required for the Slow template";
};

export const summaryDekRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  if (isStandardArticle(document)) {
    return fieldHasContent(value) ? true : "Homepage Dek is required";
  }
  if (isMediaArticle(document)) {
    return fieldHasContent(value) ? true : "Description is required";
  }
  return true;
};

export const mediaPublicationDateRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  if (!isMediaArticle(document)) {
    return true;
  }

  return value ? true : "Publication date is required";
};

export const standardBylineRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  if (!isStandardArticle(document)) {
    return true;
  }

  return value ? true : "Byline is required";
};

export const standardSectionRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  if (!isStandardArticle(document)) {
    return true;
  }

  return value ? true : "Section is required";
};

export const simplecastPodcastRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  if (!isPodcastArticle(document)) {
    return true;
  }

  return value ? true : "Simplecast podcast is required for podcast articles";
};

export const featuredVideoRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  if (!isVideoArticle(document)) {
    return true;
  }

  const hasFile = Boolean(
    (value as { file?: { asset?: unknown } } | undefined)?.file?.asset,
  );
  const hasUrl = Boolean((value as { url?: string } | undefined)?.url);

  return hasFile || hasUrl
    ? true
    : "A video file or video URL is required for video articles";
};

export const standardArticleBodyCopyRequiredError = (
  document: unknown,
  value: unknown,
): true | string => {
  return standardArticleRequiredValidation(
    document,
    value,
    "Body copy is required",
  );
};
