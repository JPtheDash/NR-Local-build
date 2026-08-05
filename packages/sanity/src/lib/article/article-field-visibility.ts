import type { ConditionalProperty } from "sanity";

import { isArticleTemplate } from "./article-template";
import {
  isMediaArticle,
  isPodcastArticle,
  isStandardArticle,
  isVideoArticle,
} from "./article-type-guards";

type DocumentContext = Readonly<{
  document?: unknown;
}>;

const documentFrom = ({ document }: DocumentContext): unknown => document;

export const hiddenUnlessStandardArticle: ConditionalProperty = (context) =>
  !isStandardArticle(documentFrom(context));

export const hiddenUnlessPodcastArticle: ConditionalProperty = (context) =>
  !isPodcastArticle(documentFrom(context));

export const hiddenUnlessVideoArticle: ConditionalProperty = (context) =>
  !isVideoArticle(documentFrom(context));

export const hiddenUnlessMediaArticle: ConditionalProperty = (context) =>
  !isMediaArticle(documentFrom(context));

export const hiddenWhenMediaArticle: ConditionalProperty = (context) =>
  isMediaArticle(documentFrom(context));

export const hiddenUnlessVideoOrStandardArticle: ConditionalProperty = (
  context,
) => {
  const document = documentFrom(context);
  return !isVideoArticle(document) && !isStandardArticle(document);
};

export const isSlowArticleTemplate = (document: unknown): boolean => {
  const template = (document as { articleTemplate?: unknown } | undefined)
    ?.articleTemplate;
  return isArticleTemplate(template) && template === "slow";
};

export const hiddenUnlessSlowArticleTemplate: ConditionalProperty = (context) =>
  !isSlowArticleTemplate(documentFrom(context));
