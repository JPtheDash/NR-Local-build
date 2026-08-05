import type { ArticleSync } from "@nr/algolia/map-article";
import type {
  AccessLevel,
  Article,
  PodcastSeries,
  Person,
  Section,
} from "@nr/sanity/types";
import { toPlainText } from "@portabletext/toolkit";
import type { createImageUrlBuilder } from "@sanity/image-url";

type ImageUrlBuilder = ReturnType<typeof createImageUrlBuilder>;

const plainText = (blocks: { _type: string }[] | undefined): string =>
  blocks && blocks.length > 0 ? toPlainText(blocks) : "";

const refIds = (
  refs: readonly { _ref: string }[] | undefined,
): string[] | null => (refs ? refs.map((ref) => ref._ref) : null);

const resolveAuthors = (
  article: Article,
  personById: ReadonlyMap<string, Person>,
): Person[] =>
  (article.byline?.authors ?? [])
    .map((author) => personById.get(author._ref))
    .filter((person): person is Person => person != null);

const resolveAccessLevel = (
  article: Article,
  accessLevelById: ReadonlyMap<string, AccessLevel>,
): AccessLevel | undefined =>
  article.accessLevel?._ref
    ? accessLevelById.get(article.accessLevel._ref)
    : undefined;

const buildIdentityFields = (article: Article) => ({
  _id: article._id,
  _createdAt: article._createdAt,
  _updatedAt: article._updatedAt,
  createdAt: article._createdAt,
  updatedAt: article._updatedAt,
  articleType: article.articleType ?? null,
  title: article.title ?? null,
  slug: article.slug?.current ?? null,
});

const buildEditorialFields = (article: Article) => ({
  tags: article.tags?.map((tag) => tag.value ?? null) ?? null,
  readingTime: article.readingTime ?? null,
  customByline: article.byline?.customByline ?? null,
  publicationDate: article.publicationDate ?? null,
  thinkpiece: article.thinkpiece ?? null,
  isArchivalContent: article.isArchivalContent ?? null,
  showDonationCta: article.showDonationCta ?? null,
  breakingNewsUntil: article.breakingNewsUntil ?? null,
});

const buildMagazineAndSeoFields = (article: Article) => ({
  magazineIssueOrder: article.magazineIssueOrder ?? null,
  magazineStartPage: article.magazineStartPage ?? null,
  noIndex: article.seoMetadata?.noIndex ?? null,
  seoTitle: article.seoMetadata?.title ?? null,
  seoDescription: article.seoMetadata?.description ?? null,
});

const simplecastPlayerUrl = (episodeId: string | undefined): string | null =>
  episodeId ? `https://player.simplecast.com/${episodeId}?dark=false` : null;

const buildMediaAndWorkflowFields = (article: Article) => {
  const featuredPodcast = simplecastPlayerUrl(
    article.simplecastPodcast?.simplecastEpisodeId,
  );
  // This script works off a raw dataset export, so asset references aren't
  // dereferenced — only the external-URL case is available here. A
  // Sanity-hosted video file has no resolvable URL in this pipeline.
  const featuredVideoUrl = article.featuredVideo?.url ?? null;

  return {
    duration: article.duration ?? null,
    episodeNumber: article.episodeNumber ?? null,
    audioUrl: article.simplecastPodcast?.simplecastMp3Url ?? null,
    featuredPodcastUrl: featuredPodcast,
    featuredVideoUrl,
    mediaVideoUrl: null,
    featuredPodcast,
    status: article.status ?? null,
    isForFastTrack: article.isForFastTrack ?? null,
    scheduledPublishAt: article.scheduledPublishAt ?? null,
  };
};

const buildTextFields = (article: Article) => ({
  summaryDek: plainText(article.summaryDek),
  mobileSummaryDek: plainText(article.mobileSummaryDek),
  extendedDek: plainText(article.extendedDek),
  bodyText: plainText(article.bodyCopy),
  whyThisMatters: plainText(article.whyThisMatters),
  transcript: plainText(article.transcript),
});

const buildAuthorFields = (authors: readonly Person[]) => ({
  authors: authors.map((person) => ({
    _id: person._id,
    name: person.displayNameByline ?? null,
    slug: person.slug?.current ?? null,
  })),
  authorNameParts: authors.map((person) => ({
    displayNameByline: person.displayNameByline ?? null,
    firstName: person.firstName ?? null,
    middleName: person.middleName ?? null,
    lastName: person.lastName ?? null,
  })),
});

const buildAccessLevelFields = (
  article: Article,
  accessLevel: AccessLevel | undefined,
) => ({
  accessLevelId: article.accessLevel?._ref ?? null,
  accessLevel: accessLevel?.title ?? null,
  entitlementCode: accessLevel?.entitlementCode ?? null,
  isPaidContent: accessLevel?.entitlementCode != null,
});

const buildImageFields = (
  article: Article,
  imageUrlBuilder: ImageUrlBuilder,
) => {
  const heroImage = article.heroImage?.image;
  return {
    imageUrl: heroImage?.asset ? imageUrlBuilder.image(heroImage).url() : null,
    heroImageRef: heroImage?.asset?._ref ?? null,
    heroImageAlt: article.heroImage?.alt ?? null,
  };
};

const buildReferenceFields = (
  article: Article,
  topicIds: string[] | null,
  authorIds: string[] | null,
) => ({
  topics: topicIds,
  topicIds,
  authorIds,
  sectionId: article.section?._ref ?? null,
  magazineIssueId: article.magazineIssue?._ref ?? null,
  magazineSectionId: article.magazineSection?._ref ?? null,
  presenterId: article.presenter?._ref ?? null,
  podcastSeriesId: article.podcastSeries?._ref ?? null,
  videoSeriesId: article.videoSeries?._ref ?? null,
  guests: refIds(article.guests),
});

const buildTaxonomySlugFields = (
  article: Article,
  sectionById: ReadonlyMap<string, Section>,
  podcastSeriesById: ReadonlyMap<string, PodcastSeries>,
) => ({
  sectionSlug:
    (article.section?._ref
      ? sectionById.get(article.section._ref)?.slug?.current
      : undefined) ?? null,
  podcastSeriesSlug:
    (article.podcastSeries?._ref
      ? podcastSeriesById.get(article.podcastSeries._ref)?.slug?.current
      : undefined) ?? null,
});

export function buildArticleSync(
  article: Article,
  personById: ReadonlyMap<string, Person>,
  accessLevelById: ReadonlyMap<string, AccessLevel>,
  sectionById: ReadonlyMap<string, Section>,
  podcastSeriesById: ReadonlyMap<string, PodcastSeries>,
  imageUrlBuilder: ImageUrlBuilder,
): ArticleSync {
  const authors = resolveAuthors(article, personById);
  const accessLevel = resolveAccessLevel(article, accessLevelById);
  const topicIds = refIds(article.topics);
  const authorIds = refIds(article.byline?.authors);

  return {
    ...buildIdentityFields(article),
    ...buildEditorialFields(article),
    ...buildMagazineAndSeoFields(article),
    ...buildMediaAndWorkflowFields(article),
    ...buildTextFields(article),
    ...buildAuthorFields(authors),
    ...buildAccessLevelFields(article, accessLevel),
    ...buildImageFields(article, imageUrlBuilder),
    ...buildReferenceFields(article, topicIds, authorIds),
    ...buildTaxonomySlugFields(article, sectionById, podcastSeriesById),
  };
}
