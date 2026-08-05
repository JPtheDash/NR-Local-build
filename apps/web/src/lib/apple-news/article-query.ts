import { defineQuery } from "next-sanity";

import type { AppleNewsBodyBlock } from "@nr/sanity/lib/apple-news/exporter/input-types";
import type { ArticleType } from "@nr/sanity/lib/article/article-type";

export type AppleNewsCustomMetadataEntry = {
  key?: string | null;
  type?: string | null;
  value?: string | null;
};

export type AppleNewsArticleFieldValue = {
  sections?: string[] | null;
  useAutomationSections?: boolean | null;
  isPreview?: string | null;
  isHidden?: string | null;
  isPaid?: string | null;
  isSponsored?: string | null;
  maturityRating?: string | null;
  appleNewsSlug?: string | null;
  pullquoteText?: string | null;
  pullquotePosition?: "top" | "middle" | "bottom" | null;
  suppressVideoURL?: boolean | null;
  useImageComponent?: boolean | null;
  customMetadata?: AppleNewsCustomMetadataEntry[] | null;
  themeOverride?: Record<string, unknown> | null;
  articleId?: string | null;
  revision?: string | null;
  shareUrl?: string | null;
  createdAt?: string | null;
  modifiedAt?: string | null;
  checksum?: string | null;
  deletedAt?: string | null;
};

export type AppleNewsAutomationRule = {
  field?: string | null;
  value?: string | null;
  topicId?: string | null;
  sectionId?: string | null;
};

export type AppleNewsSettingsQueryResult = {
  autoPublish?: boolean | null;
  autoUpdate?: boolean | null;
  autoDeleteOnUnpublish?: boolean | null;
  autoDeleteOnDelete?: boolean | null;
  skipAutoPublishTopicIds?: (string | null)[] | null;
  activeTheme?: Record<string, unknown> | null;
  componentAlerts?: string | null;
  useRemoteImages?: boolean | null;
  fullBleedImages?: boolean | null;
  deduplicateCoverMedia?: boolean | null;
  htmlSupport?: boolean | null;
  inArticlePosition?: number | null;
  automationRules?: AppleNewsAutomationRule[] | null;
} | null;

export type AppleNewsArticleQueryResult = {
  _id: string;
  _createdAt: string;
  _updatedAt: string;
  title?: string | null;
  slug?: string | null;
  summaryDek?: string | null;
  publicationDate?: string | null;
  heroImage?: {
    url?: string | null;
    alt?: string | null;
    caption?: string | null;
  } | null;
  byline?: {
    customByline?: string | null;
    authors?: ({ name?: string | null } | null)[] | null;
  } | null;
  bodyCopy?: AppleNewsBodyBlock[] | null;
  topics?: ({ _id: string } | null)[] | null;
  articleType?: ArticleType | null;
  section?: { _id: string; slug?: string | null } | null;
  podcastSeries?: { slug?: string | null } | null;
  appleNews?: AppleNewsArticleFieldValue | null;
} | null;

export type AppleNewsExportQueryResult = {
  article: AppleNewsArticleQueryResult;
  settings: AppleNewsSettingsQueryResult;
};

const SETTINGS_PROJECTION = /* groq */ `{
  autoPublish,
  autoUpdate,
  autoDeleteOnUnpublish,
  autoDeleteOnDelete,
  "skipAutoPublishTopicIds": skipAutoPublishTopics[]._ref,
  activeTheme->,
  componentAlerts,
  useRemoteImages,
  fullBleedImages,
  deduplicateCoverMedia,
  htmlSupport,
  inArticlePosition,
  automationRules[]{
    field,
    value,
    "topicId": matchTopic._ref,
    "sectionId": matchSection._ref
  }
}`;

export const APPLE_NEWS_EXPORT_QUERY = defineQuery(`{
  "article": *[_type == "article" && _id == $id][0]{
    _id,
    _createdAt,
    _updatedAt,
    title,
    "slug": slug.current,
    summaryDek,
    publicationDate,
    heroImage{
      "url": image.asset->url,
      alt,
      caption
    },
    byline{
      customByline,
      authors[]->{ "name": displayNameByline }
    },
    bodyCopy[]{
      ...,
      _type == "pdfEmbed" => { "fileUrl": file.asset->url },
      _type == "image" => { "url": asset->url }
    },
    topics[]->{ _id },
    articleType,
    section->{ _id, "slug": slug.current },
    "podcastSeries": podcastSeries->{ "slug": slug.current },
    appleNews{
      ...,
      themeOverride->
    }
  },
  "settings": *[_id == "appleNewsSettings"][0]${SETTINGS_PROJECTION}
}`);

export const APPLE_NEWS_THEME_BY_NAME_QUERY = defineQuery(
  `*[_type == "appleNewsTheme" && name == $name && !(_id in path("drafts.**"))][0]`,
);

export type AppleNewsStoredIdQueryResult = {
  published?: string | null;
  draft?: string | null;
};

export const APPLE_NEWS_STORED_ID_QUERY = defineQuery(`{
  "published": *[_id == $id][0].appleNews.articleId,
  "draft": *[_id == $draftId][0].appleNews.articleId
}`);

export type AppleNewsAutosyncQueryResult = {
  settings: {
    autoPublish?: boolean | null;
    autoUpdate?: boolean | null;
    autoDeleteOnUnpublish?: boolean | null;
    autoDeleteOnDelete?: boolean | null;
    skipAutoPublishTopicIds?: (string | null)[] | null;
    autoPublishSectionIds?: (string | null)[] | null;
    autoPublishArticleTypes?: (string | null)[] | null;
  } | null;
  published: {
    articleId?: string | null;
    deletedAt?: string | null;
    topicIds?: (string | null)[] | null;
    sectionId?: string | null;
    articleType?: string | null;
  } | null;
  draft: {
    articleId?: string | null;
  } | null;
};

export const APPLE_NEWS_AUTOSYNC_QUERY = defineQuery(`{
  "settings": *[_id == "appleNewsSettings"][0]{
    autoPublish,
    autoUpdate,
    autoDeleteOnUnpublish,
    autoDeleteOnDelete,
    "skipAutoPublishTopicIds": skipAutoPublishTopics[]._ref,
    "autoPublishSectionIds": autoPublishSections[]._ref,
    autoPublishArticleTypes
  },
  "published": *[_id == $id][0]{
    "articleId": appleNews.articleId,
    "deletedAt": appleNews.deletedAt,
    "topicIds": topics[]._ref,
    "sectionId": section._ref,
    articleType
  },
  "draft": *[_id == $draftId][0]{
    "articleId": appleNews.articleId
  }
}`);
