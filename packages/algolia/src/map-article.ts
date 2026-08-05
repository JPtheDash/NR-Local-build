import type { ArticleRecord } from "@nr/algolia/article-record";
import { ARTICLE_STAGE_SLUGS } from "@nr/sanity/article-workflow";
import { personDisplayName } from "@nr/sanity/lib/person/person-display-name";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";
import type { ARTICLE_SYNC_QUERY_RESULT } from "@nr/sanity/types";

export type ArticleSync = NonNullable<ARTICLE_SYNC_QUERY_RESULT>;

const toTimestamp = (iso?: string | null): number | null =>
  iso ? Math.floor(new Date(iso).getTime() / 1000) : null;

const emptyToNull = (value?: string | null): string | null => value || null;

const compact = <T>(
  values: readonly (T | null | undefined)[] | null | undefined,
): T[] => (values ?? []).flatMap((value) => (value == null ? [] : [value]));

export const isSearchable = (article: ArticleSync): boolean => {
  if (article.noIndex) {
    return false;
  }
  if (article.status && article.status !== ARTICLE_STAGE_SLUGS.published) {
    return false;
  }
  if (
    article.scheduledPublishAt &&
    new Date(article.scheduledPublishAt).getTime() > Date.now()
  ) {
    return false;
  }
  // A record the results list can't turn into a card — no title, or no
  // resolvable URL (e.g. a section-less article, or a podcast with no series)
  // — never renders, yet would still inflate the result count and the author
  // facet. Keep it out of the index so both stay honest.
  if (!article.title || !article.slug) {
    return false;
  }
  return (
    buildArticlePath({
      articleType: article.articleType,
      slug: article.slug,
      sectionSlug: article.sectionSlug,
      podcastSeriesSlug: article.podcastSeriesSlug,
    }) != null
  );
};

export const mapArticle = (article: ArticleSync): ArticleRecord => ({
  objectID: article._id,
  title: emptyToNull(article.title),
  slug: emptyToNull(article.slug),
  dek: emptyToNull(article.summaryDek),
  extendedDek: emptyToNull(article.extendedDek),
  whyThisMatters: emptyToNull(article.whyThisMatters),
  body: emptyToNull(article.bodyText),
  seoTitle: emptyToNull(article.seoTitle),
  seoDescription: emptyToNull(article.seoDescription),
  sectionId: emptyToNull(article.sectionId),
  sectionSlug: emptyToNull(article.sectionSlug),
  podcastSeriesSlug: emptyToNull(article.podcastSeriesSlug),
  topicIds: compact(article.topicIds),
  tags: compact(article.tags),
  authorIds: compact(article.authorIds),
  authors: compact(article.authorNameParts).map(personDisplayName),
  customByline: emptyToNull(article.customByline),
  articleType: article.articleType ?? null,
  featuredVideo: emptyToNull(article.featuredVideoUrl),
  featuredPodcast: emptyToNull(article.featuredPodcast),
  thinkpiece: article.thinkpiece ?? false,
  isForFastTrack: article.isForFastTrack ?? false,
  isArchivalContent: article.isArchivalContent ?? false,
  accessLevel: emptyToNull(article.accessLevel),
  entitlementCode: emptyToNull(article.entitlementCode),
  heroImage: emptyToNull(article.imageUrl),
  heroImageAlt: emptyToNull(article.heroImageAlt),
  magazineIssueOrder: article.magazineIssueOrder ?? null,
  magazineStartPage:
    article.magazineStartPage == null
      ? null
      : String(article.magazineStartPage),
  publicationDate: emptyToNull(article.publicationDate),
  publicationTimestamp: toTimestamp(article.publicationDate) ?? 0,
  createdAt: emptyToNull(article.createdAt),
  createdAtTimestamp: toTimestamp(article.createdAt) ?? 0,
  updatedAt: emptyToNull(article.updatedAt),
  updatedAtTimestamp: toTimestamp(article.updatedAt) ?? 0,
  scheduledPublishAtTimestamp: toTimestamp(article.scheduledPublishAt),
  breakingNewsUntilTimestamp: toTimestamp(article.breakingNewsUntil),
});
