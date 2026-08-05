import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";
import { stegaClean } from "next-sanity";

import type { ImageProps } from "@/components/Image/Image";
import { urlFor } from "@/sanity/image";
import {
  mapArticleCardBase,
  mapArticleCardDek,
} from "@/sanity/map-article-card";

import {
  getConstrainedImageDimensions,
  standardCardPackageFeaturedImageMaxHeight,
  standardCardPackageFeaturedImageMaxWidth,
  standardCardPackageSecondaryImageMaxHeight,
  standardCardPackageSecondaryImageMaxWidth,
} from "./standard-card-package-utils";
import type {
  StandardCardPackageFeaturedArticle,
  StandardCardPackageSecondaryArticle,
} from "./standard-card-package-types";
import type { StandardCardPackageProps } from "./StandardCardPackage";

type SanityStandardCardPackage = Extract<
  NonNullable<
    NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
  >[number],
  { _type: "standardCardPackage" }
>;

type SanityArticle = NonNullable<SanityStandardCardPackage["featuredItem"]>;

type SanityHeroImage = NonNullable<SanityArticle["heroImage"]>;

type SanitySecondaryItem = NonNullable<
  SanityStandardCardPackage["secondaryItems"]
>[number];

type ImageMaxSize = Readonly<{ maxWidth: number; maxHeight: number }>;

const featuredImageMaxSize: ImageMaxSize = {
  maxWidth: standardCardPackageFeaturedImageMaxWidth,
  maxHeight: standardCardPackageFeaturedImageMaxHeight,
};

const secondaryImageMaxSize: ImageMaxSize = {
  maxWidth: standardCardPackageSecondaryImageMaxWidth,
  maxHeight: standardCardPackageSecondaryImageMaxHeight,
};

const mapImage = (
  heroImage: SanityHeroImage | null | undefined,
  maxSize: ImageMaxSize,
): ImageProps | null => {
  const dimensions = heroImage?.image?.dimensions;
  const alt = stegaClean(heroImage?.alt ?? "").trim();
  if (
    !alt ||
    !heroImage?.image?.asset ||
    !dimensions?.width ||
    !dimensions.height
  ) {
    return null;
  }

  const { width, height } = getConstrainedImageDimensions(
    dimensions.width,
    dimensions.height,
    maxSize.maxWidth,
    maxSize.maxHeight,
  );
  const { lqip } = heroImage.image;

  return {
    src: urlFor(heroImage.image).width(width).height(height).fit("max").url(),
    alt,
    width,
    height,
    ...(lqip ? { blurDataURL: lqip, placeholder: "blur" as const } : {}),
  };
};

export const mapFeaturedArticle = (
  article: SanityArticle | null | undefined,
): StandardCardPackageFeaturedArticle | null => {
  if (!article) {
    return null;
  }
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }
  return {
    title: base.title,
    href: base.href,
    dek: mapArticleCardDek(article).summaryDek,
    image: mapImage(article.heroImage, featuredImageMaxSize) ?? undefined,
    authors: base.authors,
  };
};

export const mapSecondaryArticle = (
  article: SanitySecondaryItem,
): StandardCardPackageSecondaryArticle | null => {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }
  return {
    id: base.id,
    title: base.title,
    link: { href: base.href },
    image: mapImage(article.heroImage, secondaryImageMaxSize) ?? undefined,
    authors: base.authors,
  };
};

export const mapStandardCardPackageToProps = (
  pkg: SanityStandardCardPackage,
): StandardCardPackageProps | null => {
  const featured = mapFeaturedArticle(pkg.featuredItem);
  if (!featured) {
    return null;
  }

  const secondaryArticles = (pkg.secondaryItems ?? [])
    .map(mapSecondaryArticle)
    .filter((a): a is StandardCardPackageSecondaryArticle => a !== null);

  return {
    featured,
    secondaryArticles,
    sectionHeader: pkg.sectionHeader ? { label: pkg.sectionHeader } : undefined,
  };
};
