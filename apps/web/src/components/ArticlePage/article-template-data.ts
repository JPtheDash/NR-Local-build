import type { SanityImageSource } from "@sanity/image-url";
import {
  isArticleTemplate,
  isHeroStyle,
} from "@nr/sanity/lib/article/article-template";
import type {
  ArticleTemplate,
  HeroStyle,
} from "@nr/sanity/lib/article/article-template";
import {
  isPodcastArticle,
  isVideoArticle,
} from "@nr/sanity/lib/article/article-type-guards";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";
import { buildTagPath } from "@nr/sanity/lib/urls/build-tag-path";
import type { ARTICLE_QUERY_RESULT } from "@nr/sanity/types";

import type { ArticleAuthorBio } from "@/components/ArticleAuthor/ArticleAuthor";
import type { ArticleTagsItem } from "@/components/ArticleTags/ArticleTags";
import type { GlobalNavigationVariant } from "@/components/GlobalNavigation/GlobalNavigation.types";
import type { ImageProps } from "@/components/Image/Image";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { getAppUrl } from "@/lib/app-url";
import { buildArticleUrl } from "@/lib/articles/article-url";
import { sanityImageToProps } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import { mapBylineAuthor } from "@/sanity/map-authors";

export type ArticleTemplateArticle = NonNullable<ARTICLE_QUERY_RESULT>;

export type PrimaryArticleAuthor = Readonly<{
  id: string;
  name: string;
  href: string;
  firstName?: string;
  lastName?: string;
  image?: SanityImageSource;
  bio?: ArticleAuthorBio;
}>;

type ArticleAuthorItem = NonNullable<ArticleTemplateArticle["authors"]>[number];

const mapArticleAuthor = (
  author: ArticleAuthorItem | null,
): PrimaryArticleAuthor | null => {
  const base = mapBylineAuthor(author);
  if (!base) {
    return null;
  }
  return {
    name: base.name,
    href: base.href,
    firstName: base.firstName,
    lastName: base.lastName,
    image: author?.headshot ?? undefined,
    bio: author?.shortBio?.length ? author.shortBio : undefined,
    id: author?._id ?? "",
  };
};

export const mapPrimaryArticleAuthor = (
  authors: ArticleTemplateArticle["authors"],
): PrimaryArticleAuthor | null =>
  (authors ?? [])
    .map(mapArticleAuthor)
    .find((author): author is PrimaryArticleAuthor => author !== null) ?? null;

const EXCLUDED_TAG_VALUES = new Set(["nrplus-member-articles"]);

export const mapArticleTags = (
  tags: ArticleTemplateArticle["tags"],
): ArticleTagsItem[] =>
  (tags ?? []).flatMap((tag) => {
    const value = tag?.value;
    const label = tag?.label;
    const href = buildTagPath(value);
    if (!value || !label || !href || EXCLUDED_TAG_VALUES.has(value)) {
      return [];
    }
    return [{ id: value, label, href }];
  });

type ArticlePathSource = Pick<
  ArticleTemplateArticle,
  "articleType" | "slug" | "section" | "podcastSeries"
>;

export const articlePath = (article: ArticlePathSource): string | null =>
  buildArticlePath({
    articleType: article.articleType,
    slug: article.slug ?? "",
    sectionSlug: article.section?.slug,
    podcastSeriesSlug: article.podcastSeries?.slug,
  });

export const articleShareUrl = (article: ArticlePathSource): string | null =>
  buildArticleUrl(getAppUrl(), {
    articleType: article.articleType,
    slug: article.slug ?? "",
    sectionSlug: article.section?.slug,
    podcastSeriesSlug: article.podcastSeries?.slug,
  });

// Derives the gift link's path from the already-computed share URL rather
// than re-deriving it from slug/section, so it can't drift from what's
// actually rendered as the share link.
export const articlePathFromShareUrl = (
  shareUrl: string | null,
): string | undefined =>
  shareUrl == null ? undefined : new URL(shareUrl).pathname;

export type InlineRecirculationCard = Readonly<{
  _id: string;
  title: string;
  href: string;
  authors: BylineAuthor[];
  image?: ImageProps;
}>;

const inlineRecirculationImageBox = { width: 400, height: 225 } as const;

type InlineRecirculationSource =
  | NonNullable<ArticleTemplateArticle["relatedContent"]>["relatedArticles"]
  | undefined;

export const mapInlineRecirculationArticles = (
  articles: InlineRecirculationSource,
): InlineRecirculationCard[] =>
  (articles ?? []).flatMap((article) => {
    if (!article) {
      return [];
    }
    const base = mapArticleCardBase(article);
    if (!base) {
      return [];
    }
    return [
      {
        _id: base.id,
        title: base.title,
        href: base.href,
        authors: base.authors,
        image: sanityImageToProps(
          article.heroImage,
          inlineRecirculationImageBox,
        ),
      },
    ];
  });

export const hasHeroImage = (
  heroImage: ArticleTemplateArticle["heroImage"],
): boolean => Boolean(heroImage?.image);

export type ArticlePresentation = {
  navVariant: GlobalNavigationVariant;
} & (
  | {
      template: "slow";
      heroStyle: HeroStyle;
    }
  | {
      template: "fast";
    }
);

export const resolveArticlePresentation = (
  article: ArticleTemplateArticle,
): ArticlePresentation => {
  if (isPodcastArticle(article)) {
    return { template: "fast", navVariant: "overlay" };
  }

  if (isVideoArticle(article)) {
    return { template: "slow", navVariant: "overlay", heroStyle: "slow" };
  }

  const template: ArticleTemplate =
    isArticleTemplate(article.articleTemplate) &&
    article.articleTemplate === "slow"
      ? "slow"
      : "fast";

  const heroStyle: HeroStyle =
    template === "slow" &&
    isHeroStyle(article.heroStyle) &&
    article.heroStyle === "immersive"
      ? "immersive"
      : "slow";

  const navVariant: GlobalNavigationVariant =
    template === "slow" &&
    heroStyle === "immersive" &&
    hasHeroImage(article.heroImage)
      ? "immersive"
      : "overlay";

  return { template, navVariant, heroStyle };
};
