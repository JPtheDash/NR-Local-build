import type { PortableTextBlock } from "@sanity/types";
import type { Article } from "@nr/sanity/types";
import type { SanityImportImage } from "@nr/wordpress-to-sanity/transform";

export const ARTICLE_TARGET_CONFIG = {
  documentNamespace: "national-review.article",
  personNamespace: "national-review.person",
  magazineIssueNamespace: "national-review.magazine-issue",
  magazineSectionNamespace: "national-review.magazine-section",
  podcastSeriesNamespace: "national-review.podcast-series",
} as const;

export type ArticleTypeValue = NonNullable<Article["articleType"]>;

// When an article's section or topics can't be resolved through the taxonomy
// mapping doc at all, it falls back to the section/topic matching its own
// content type — these titles are the same for both, and both already exist
// as rows in section-mapping.json / topic-mapping.json.
export const FALLBACK_TAXONOMY_TITLE_BY_ARTICLE_TYPE: Record<
  ArticleTypeValue,
  string
> = {
  article: "Articles",
  video: "Videos",
  podcast: "Podcasts",
};

type ArticleBodyCopyMember = NonNullable<Article["bodyCopy"]>[number];

// Generated members of the body-copy array.
export type ArticleVideoEmbedBlock = Extract<
  ArticleBodyCopyMember,
  { _type: "videoEmbed" }
>;

export type ArticleSocialEmbedBlock = Extract<
  ArticleBodyCopyMember,
  { _type: "socialEmbed" }
>;

export type ArticleEmbedBlock = Extract<
  ArticleBodyCopyMember,
  { _type: "embedBlock" }
>;

export type ArticlePdfEmbedBlock = Extract<
  ArticleBodyCopyMember,
  { _type: "pdfEmbed" }
>;

export type ArticlePullQuoteBlock = Extract<
  ArticleBodyCopyMember,
  { _type: "pullQuote" }
>;

// Inline image differs only in the asset representation (uploaded by URL).
export type ArticleInlineImageImport = Omit<
  Extract<ArticleBodyCopyMember, { _type: "inlineImage" }>,
  "image"
> & {
  image: SanityImportImage;
};

export type ArticleBodyCustomBlock =
  | ArticleVideoEmbedBlock
  | ArticleSocialEmbedBlock
  | ArticleEmbedBlock
  | ArticlePdfEmbedBlock
  | ArticlePullQuoteBlock
  | ArticleInlineImageImport;

// Hero image differs only in the asset representation (uploaded by URL).
export type ArticleHeroImageImport = Omit<
  NonNullable<Article["heroImage"]>,
  "image"
> & {
  image: SanityImportImage;
};

export type ArticleSocialMediaImport = Omit<
  NonNullable<Article["socialMedia"]>,
  "image"
> & {
  image?: SanityImportImage;
};

export type ArticleSeoMetadataImport = Omit<
  NonNullable<Article["seoMetadata"]>,
  "ogImage"
> & {
  ogImage?: SanityImportImage;
};

// NDJSON import shape: generated Article minus server-managed and
// studio/workflow fields, overriding only fields whose import representation differs.
export type ArticleImportDocument = Omit<
  Article,
  | "_createdAt"
  | "_updatedAt"
  | "_rev"
  | "bodyCopy"
  | "heroImage"
  | "seoMetadata"
  | "socialMedia"
  | "status"
  | "statuses"
  | "summaryDek"
> & {
  bodyCopy?: (PortableTextBlock | ArticleBodyCustomBlock)[];
  heroImage?: ArticleHeroImageImport;
  seoMetadata?: ArticleSeoMetadataImport;
  socialMedia?: ArticleSocialMediaImport;
  summaryDek?: PortableTextBlock[];
};
