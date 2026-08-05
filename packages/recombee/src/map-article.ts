import type { ARTICLE_SYNC_QUERY_RESULT } from "@nr/sanity/types";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

import { bylineAuthorIds, peopleToBylines } from "./bylines";
import { emptyItemValues } from "./item-values";
import type { ItemValues } from "./item-values";
import { compact, orFalse } from "./map-helpers";

export type ArticleSync = NonNullable<ARTICLE_SYNC_QUERY_RESULT>;

// Relative on purpose: consumers resolve against whichever host serves them.
const buildUrl = (article: ArticleSync): string | null =>
  article.slug
    ? buildArticlePath({
        articleType: article.articleType,
        slug: article.slug,
        sectionSlug: article.sectionSlug,
        podcastSeriesSlug: article.podcastSeriesSlug,
      })
    : null;

const resolveBylines = (article: ArticleSync) => {
  const authors = peopleToBylines(article.authors);
  if (authors.length > 0) {
    return authors;
  }
  return article.customByline
    ? [{ id: null, name: article.customByline, slug: null }]
    : [];
};

export const mapArticleToItemValues = (article: ArticleSync): ItemValues => {
  const bylines = resolveBylines(article);

  return {
    ...emptyItemValues(),
    cmsContentType: "article",
    title: article.title,
    url: buildUrl(article),
    articleType: article.articleType,
    topics: compact(article.topics),
    sectionId: article.sectionId,
    tags: compact(article.tags),
    readingTime: article.readingTime,
    authors: bylineAuthorIds(bylines),
    bylines: JSON.stringify(bylines),
    summaryDek: article.summaryDek,
    mobileSummaryDek: article.mobileSummaryDek,
    extendedDek: article.extendedDek,
    bodyText: article.bodyText,
    whyThisMatters: article.whyThisMatters,
    image: article.imageUrl,
    // Falls back to creation time so undated articles still rank in recency scenarios.
    published: article.publicationDate ?? article._createdAt,
    accessLevelId: article.accessLevelId,
    isPaidContent: orFalse(article.isPaidContent),
    isThinkpiece: orFalse(article.thinkpiece),
    isArchival: orFalse(article.isArchivalContent),
    showDonationCta: orFalse(article.showDonationCta),
    breakingUntil: article.breakingNewsUntil,
    noIndex: orFalse(article.noIndex),
    magazineIssueOrder: article.magazineIssueOrder,
    magazineStartPage: article.magazineStartPage,
    magazineIssueId: article.magazineIssueId,
    magazineSectionId: article.magazineSectionId,
    duration: article.duration,
    guests: compact(article.guests),
    transcript: article.transcript,
    presenterId: article.presenterId,
    episodeNumber: article.episodeNumber,
    podcastSeriesId: article.podcastSeriesId,
    videoSeriesId: article.videoSeriesId,
    audioUrl: article.audioUrl,
    featuredPodcastUrl: article.featuredPodcastUrl,
    featuredVideoUrl: article.featuredVideoUrl,
    mediaVideoUrl: article.mediaVideoUrl,
    active: true,
    updatedAt: article._updatedAt,
  };
};
