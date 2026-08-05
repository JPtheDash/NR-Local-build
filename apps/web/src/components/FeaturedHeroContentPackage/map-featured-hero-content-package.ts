import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";
import type {
  ArticleCardProjection,
  HeroImageProjection,
  ProjectionImage,
} from "@nr/sanity/fragment-types";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";
import { stegaClean } from "next-sanity";

import type { ImageProps } from "@/components/Image/Image";
import { subscriptionCtaImageMaxSize } from "@/components/SubscriptionCtaBlock/subscription-cta-block.constants";

import type { BylineAuthor } from "@/components/ui/byline/byline";
import { urlFor } from "@/sanity/image";
import {
  mapArticleCardBase,
  mapArticleCardDek,
  mapArticleCardEyebrow,
} from "@/sanity/map-article-card";
import { mapAuthors } from "@/sanity/map-authors";

import type {
  FeaturedHeroContentPackageCard,
  FeaturedHeroContentPackageFeed,
  FeaturedHeroContentPackageHero,
  FeaturedHeroContentPackageProps,
  FeaturedHeroContentPackageSubscriptionCta,
} from "./FeaturedHeroContentPackage";
import {
  featuredHeroCardImageMaxHeight,
  featuredHeroCardImageMaxWidth,
  featuredHeroHeroImageMaxHeight,
  featuredHeroHeroImageMaxWidth,
  getConstrainedImageDimensions,
} from "./featured-hero-content-package-utils";

type FeaturedHeroPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["featuredHeroContentPackage"]
>;

type MappedImage = Pick<
  ImageProps,
  "alt" | "blurDataURL" | "height" | "placeholder" | "src" | "width"
>;

type ArticleBase = {
  article: ArticleCardProjection;
  title: string;
  slug: string;
  href: string;
  authors: BylineAuthor[];
  image: MappedImage | undefined;
  eyebrow: string | undefined;
};

type ImageMaxSize = Readonly<{ maxWidth: number; maxHeight: number }>;

const heroImageMaxSize: ImageMaxSize = {
  maxWidth: featuredHeroHeroImageMaxWidth,
  maxHeight: featuredHeroHeroImageMaxHeight,
};

const cardImageMaxSize: ImageMaxSize = {
  maxWidth: featuredHeroCardImageMaxWidth,
  maxHeight: featuredHeroCardImageMaxHeight,
};

const mapConstrainedSanityImageSource = (
  source: ProjectionImage | null | undefined,
  maxSize: ImageMaxSize,
): Omit<MappedImage, "alt"> | null => {
  const dimensions = source?.dimensions;
  if (!source?.asset || !dimensions?.width || !dimensions.height) {
    return null;
  }

  const { width, height } = getConstrainedImageDimensions(
    dimensions.width,
    dimensions.height,
    maxSize.maxWidth,
    maxSize.maxHeight,
  );
  const { lqip } = source;

  return {
    src: urlFor(source)
      .width(maxSize.maxWidth)
      .height(maxSize.maxHeight)
      .fit("max")
      .url(),
    width,
    height,
    ...(lqip ? { blurDataURL: lqip, placeholder: "blur" as const } : {}),
  };
};

const mapImage = (
  heroImage: HeroImageProjection | null | undefined,
  maxSize: ImageMaxSize,
): MappedImage | null => {
  const alt = stegaClean(heroImage?.alt ?? "").trim();
  const mapped = mapConstrainedSanityImageSource(heroImage?.image, maxSize);
  if (!alt || !mapped) {
    return null;
  }

  return { ...mapped, alt };
};

const extractArticleBase = (
  article: ArticleCardProjection | null | undefined,
): ArticleBase | null => {
  if (!article) {
    return null;
  }
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }
  return {
    article,
    title: base.title,
    slug: base.slug,
    href: base.href,
    authors: base.authors,
    image: mapImage(article.heroImage, cardImageMaxSize) ?? undefined,
    eyebrow: mapArticleCardEyebrow(article.topics),
  };
};

const mapArticleToCard = (
  article: ArticleCardProjection | null | undefined,
): FeaturedHeroContentPackageCard | null => {
  const base = extractArticleBase(article);
  if (!base) {
    return null;
  }
  return {
    title: base.title,
    link: { href: base.href },
    authors: base.authors,
    image: base.image,
  };
};

const mapRelatedStory = (article: ArticleCardProjection | null | undefined) => {
  const base = extractArticleBase(article);
  if (!base) {
    return null;
  }
  return {
    title: base.title,
    href: base.href,
    authors: base.authors,
    eyebrow: base.eyebrow,
    image: base.image,
  };
};

const mapFeed = (
  myFeedUrl: FeaturedHeroPackage["myFeedUrl"],
): FeaturedHeroContentPackageFeed | null => {
  const label = stegaClean(myFeedUrl?.label ?? "").trim();
  const href = stegaClean(myFeedUrl?.href ?? "").trim();
  if (!label || !href) {
    return null;
  }
  return { label, href };
};

const mapSubscriptionCta = (
  subscriptionCta: FeaturedHeroPackage["subscriptionCta"],
): FeaturedHeroContentPackageSubscriptionCta | null => {
  if (!subscriptionCta) {
    return null;
  }

  const text = stegaClean(subscriptionCta.text ?? "").trim();
  const ctaLabel = stegaClean(subscriptionCta.ctaButtonText ?? "").trim();
  const ctaHref = stegaClean(subscriptionCta.ctaLink ?? "").trim();
  const mappedImage = mapConstrainedSanityImageSource(
    subscriptionCta.image,
    subscriptionCtaImageMaxSize,
  );
  const image =
    mappedImage && subscriptionCta.image?.asset
      ? {
          ...mappedImage,
          src: urlFor(subscriptionCta.image)
            .ignoreImageParams()
            .width(subscriptionCtaImageMaxSize.maxWidth)
            .fit("max")
            .url(),
        }
      : null;

  if (!text || !ctaLabel || !ctaHref || !image) {
    return null;
  }

  return {
    text,
    image,
    cta: { label: ctaLabel, href: ctaHref },
  };
};

const resolveHeroImage = (
  pkg: FeaturedHeroPackage,
  maxSize: ImageMaxSize,
): MappedImage | null =>
  mapImage(pkg.heroImageOverride ?? pkg.featuredItem?.heroImage, maxSize);

const mapHero = (
  featuredItem: NonNullable<FeaturedHeroPackage["featuredItem"]>,
  heroImage: MappedImage,
  title: string,
  href: string,
): FeaturedHeroContentPackageHero => {
  const { relatedContent } = featuredItem;
  const relatedStories = [
    ...(relatedContent?.relatedArticles ?? []),
    ...(relatedContent?.relatedArchivalArticles ?? []),
  ]
    .map(mapRelatedStory)
    .filter((s): s is NonNullable<typeof s> => s !== null);

  return {
    title,
    href,
    image: heroImage,
    authors: mapAuthors(featuredItem.byline),
    bylineLabel: "writtenBy",
    dek: mapArticleCardDek(featuredItem).summaryDek,
    mobileDek: mapArticleCardDek(featuredItem).mobileSummaryDek,
    relatedStories: relatedStories.length > 0 ? relatedStories : undefined,
  };
};

const mapStandardCards = (
  secondaryArticles: FeaturedHeroPackage["secondaryArticles"],
): readonly FeaturedHeroContentPackageCard[] | null => {
  const cards = (secondaryArticles ?? [])
    .map(mapArticleToCard)
    .filter((c): c is FeaturedHeroContentPackageCard => c !== null);
  return cards.slice(0, 2);
};

type FeaturedHeroPackageContext = Readonly<{
  featuredItem: NonNullable<FeaturedHeroPackage["featuredItem"]>;
  pkg: FeaturedHeroPackage;
  href: string;
  title: string;
}>;

const parseFeaturedHeroPackage = (
  data: ACTIVE_HOME_PAGE_QUERY_RESULT,
): FeaturedHeroPackageContext | null => {
  const pkg = data?.featuredHeroContentPackage;
  if (!pkg) {
    return null;
  }

  const { featuredItem } = pkg;
  const title = stegaClean(featuredItem?.title ?? "").trim();
  const slug = stegaClean(featuredItem?.slug ?? "").trim();
  if (!title || !slug || !featuredItem) {
    return null;
  }

  const href = buildArticlePath({
    articleType: featuredItem.articleType,
    slug,
    sectionSlug: featuredItem.section?.slug,
    podcastSeriesSlug: featuredItem.podcastSeries?.slug,
  });
  if (!href) {
    return null;
  }

  return { pkg, featuredItem, title, href };
};

export const mapFeaturedHeroContentPackageToProps = (
  data: ACTIVE_HOME_PAGE_QUERY_RESULT,
): FeaturedHeroContentPackageProps | null => {
  const context = parseFeaturedHeroPackage(data);
  if (!context) {
    return null;
  }

  const { featuredItem, pkg, href, title } = context;
  const heroImage = resolveHeroImage(pkg, heroImageMaxSize);
  if (!heroImage) {
    return null;
  }

  const standardCards = mapStandardCards(pkg.secondaryArticles);
  if (!standardCards) {
    return null;
  }

  const recommendedCards = (pkg.recommendedArticles ?? [])
    .map(mapArticleToCard)
    .filter((c): c is FeaturedHeroContentPackageCard => c !== null);

  return {
    hero: mapHero(featuredItem, heroImage, title, href),
    standardCards,
    recommendedCards,
    recommendedLabel: pkg.title ?? undefined,
    feed: mapFeed(pkg.myFeedUrl) ?? undefined,
    subscriptionCta: mapSubscriptionCta(pkg.subscriptionCta) ?? undefined,
  };
};
