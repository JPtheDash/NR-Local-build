import { stegaClean } from "next-sanity";

import type { FastAndSlowContentPackageProps } from "@/components/FastAndSlowContentPackage/FastAndSlowContentPackage";
import type {
  FastAndSlowArticleTriple,
  FastAndSlowMagazineArticle,
  FastAndSlowMagazineIssue,
} from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";
import type { ImageProps } from "@/components/Image/Image";
import { RECOMMENDED_CARD_IMAGE_SIZE } from "@/lib/recombee/recommended-article";
import { urlFor } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import type {
  ACTIVE_HOME_PAGE_QUERY_RESULT,
  FAST_SLOW_CORNER_ARTICLES_QUERY_RESULT,
} from "@nr/sanity/types";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

export type FastSlowData = Extract<
  ContentPackage,
  { _type: "fastSlowContentPackage" }
>;

// Fetched separately — see fetchFastSlowCornerArticles.
export type CornerArticleItem = FAST_SLOW_CORNER_ARTICLES_QUERY_RESULT[number];
type RecommendedArticleItem = NonNullable<
  FastSlowData["recommendedArticles"]
>[number];

// Both sides are ${articleCardProjection}; the union exists only because one
// now arrives from its own query and the other still rides the page query.
type ArticleCardItem = CornerArticleItem | RecommendedArticleItem;

type MagazineArchiveItem = NonNullable<
  NonNullable<FastSlowData["magazineArchives"]>[number]
>;
type MagazineArticleItem = NonNullable<
  NonNullable<FastSlowData["magazineArticles"]>[number]
>;

type ArticleImage = NonNullable<
  NonNullable<ArticleCardItem["heroImage"]>["image"]
>;
type MagazineIssueImage = NonNullable<
  NonNullable<MagazineArchiveItem["heroImage"]>["image"]
>;

const archiveCoverWidth = 300;
const archiveCoverHeight = 400;
const archiveArticleWidth = 400;
const archiveArticleHeight = 533;
const cornerArticleWidth = 640;
const cornerArticleHeight = 360;

function buildImage(
  imageSource: ArticleImage | MagazineIssueImage,
  alt: string,
  width: number,
  height: number,
): ImageProps {
  const src = urlFor(imageSource)
    .width(width)
    .height(height)
    .fit("crop")
    .auto("format")
    .url();

  return {
    alt,
    height,
    sizes: `(max-width: 1024px) 50vw, ${width}px`,
    src,
    width,
    ...(imageSource.lqip
      ? { blurDataURL: imageSource.lqip, placeholder: "blur" as const }
      : {}),
  };
}

function mapArticleCard(
  article: ArticleCardItem | MagazineArticleItem,
  imageWidth: number,
  imageHeight: number,
): FastAndSlowMagazineArticle | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const imageSource = article.heroImage?.image;
  const alt = stegaClean(article.heroImage?.alt ?? "").trim();
  if (!alt || !imageSource?.asset) {
    return null;
  }

  return {
    title: base.title,
    href: base.href,
    image: buildImage(imageSource, alt, imageWidth, imageHeight),
    authors: [...base.authors],
  };
}

function mapArticleTriple(
  articles: readonly ArticleCardItem[],
  imageWidth: number,
  imageHeight: number,
): FastAndSlowArticleTriple | null {
  const seen = new Set<string>();
  const mapped = articles.flatMap((article) => {
    if (seen.has(article._id)) {
      return [];
    }
    seen.add(article._id);
    const result = mapArticleCard(article, imageWidth, imageHeight);
    return result ? [result] : [];
  });
  if (mapped.length < 3) {
    return null;
  }
  return [mapped[0], mapped[1], mapped[2]];
}

// The editor-curated recommendations on the package, used as the fallback when
// Recombee is disabled or returns too few items.
export function mapCuratedRecommendedArticles(
  articles: NonNullable<FastSlowData["recommendedArticles"]>,
): FastAndSlowArticleTriple | null {
  return mapArticleTriple(
    articles,
    RECOMMENDED_CARD_IMAGE_SIZE,
    RECOMMENDED_CARD_IMAGE_SIZE,
  );
}

function resolveMagazineArchiveHref(
  article: MagazineArchiveItem,
  slug: string,
): string | null {
  return buildArticlePath({
    articleType: article.articleType,
    slug,
    sectionSlug: article.section?.slug,
    podcastSeriesSlug: article.podcastSeries?.slug,
  });
}

function mapMagazineIssue(
  article: MagazineArchiveItem,
): FastAndSlowMagazineIssue | null {
  const slug = stegaClean(article.slug ?? "").trim();
  if (!slug) {
    return null;
  }

  const href = resolveMagazineArchiveHref(article, slug);
  if (!href) {
    return null;
  }

  const imageSource = article.heroImage?.image;
  const alt = stegaClean(article.heroImage?.alt ?? "").trim();
  if (!alt || !imageSource?.asset) {
    return null;
  }

  const rawDate = stegaClean(article.publicationDate ?? "").trim();
  const issueDate = rawDate
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(rawDate))
    : stegaClean(article.title ?? "").trim();
  if (!issueDate) {
    return null;
  }

  return {
    coverImage: buildImage(
      imageSource,
      alt,
      archiveCoverWidth,
      archiveCoverHeight,
    ),
    isLatestIssue: true,
    issueDate,
    href,
    showViewIssueButton: true,
  };
}

// Recommendations are resolved separately (Recombee, or the curated fallback)
// and injected at render, so they are not part of these mapped props.
export type FastAndSlowContentPackageBaseProps = Omit<
  FastAndSlowContentPackageProps,
  "recommendedArticles"
>;

export function mapFastAndSlowContentPackage(
  contentPackage: FastSlowData,
  cornerArticles: readonly CornerArticleItem[],
): FastAndSlowContentPackageBaseProps | null {
  const magazineIssues = (contentPackage.magazineArchives ?? []).flatMap(
    (item) => {
      if (!item) {
        return [];
      }
      const mapped = mapMagazineIssue(item);
      return mapped ? [mapped] : [];
    },
  );

  const magazineArticles = (contentPackage.magazineArticles ?? []).flatMap(
    (item) => {
      if (!item) {
        return [];
      }
      const mapped = mapArticleCard(
        item,
        archiveArticleWidth,
        archiveArticleHeight,
      );
      return mapped ? [mapped] : [];
    },
  );

  const isValidLayout =
    (magazineIssues.length === 1 && magazineArticles.length === 1) ||
    (magazineIssues.length === 2 && magazineArticles.length === 0) ||
    (magazineIssues.length === 0 && magazineArticles.length === 2);

  if (!isValidLayout) {
    return null;
  }

  const mappedCornerArticles =
    mapArticleTriple(cornerArticles, cornerArticleWidth, cornerArticleHeight) ??
    undefined;

  return {
    magazineIssues,
    magazineArticles,
    cornerArticles: mappedCornerArticles,
    archiveCta: { href: "/magazine/archive" },
  };
}
