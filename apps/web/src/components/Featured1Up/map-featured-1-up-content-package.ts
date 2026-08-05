import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";
import type { AuthorProjection } from "@nr/sanity/fragment-types";
import type { ImageProps } from "@/components/Image/Image";
import { stegaClean } from "next-sanity";
import { urlFor } from "@/sanity/image";
import {
  mapArticleCardBase,
  mapArticleCardEyebrow,
} from "@/sanity/map-article-card";

import {
  featured1UpImageMaxHeight,
  featured1UpImageMaxWidth,
  featured1UpRelatedStoryImageMaxHeight,
  featured1UpRelatedStoryImageMaxWidth,
  getConstrainedImageDimensions,
} from "./featured-1-up-content-package-utils";
import type {
  Featured1UpAvatarProps,
  Featured1UpProps,
} from "./featured-1-up-types";

type SanityFeatured1UpPackage = Extract<
  NonNullable<
    NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
  >[number],
  { _type: "featured1UpContentPackage" }
>;

type SanityArticle = NonNullable<SanityFeatured1UpPackage["featuredItem"]>;

type SanityHeroImage = NonNullable<SanityArticle["heroImage"]>;

type MappedImage = Pick<
  ImageProps,
  "alt" | "blurDataURL" | "height" | "placeholder" | "src" | "width"
>;

type ImageMaxSize = Readonly<{ maxWidth: number; maxHeight: number }>;

const featuredImageMaxSize: ImageMaxSize = {
  maxWidth: featured1UpImageMaxWidth,
  maxHeight: featured1UpImageMaxHeight,
};

const relatedStoryImageMaxSize: ImageMaxSize = {
  maxWidth: featured1UpRelatedStoryImageMaxWidth,
  maxHeight: featured1UpRelatedStoryImageMaxHeight,
};

const mapImage = (
  heroImage: SanityHeroImage | null | undefined,
  maxSize: ImageMaxSize,
): MappedImage | null => {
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
    src: urlFor(heroImage.image)
      .width(maxSize.maxWidth)
      .height(maxSize.maxHeight)
      .fit("max")
      .url(),
    alt,
    width,
    height,
    ...(lqip ? { blurDataURL: lqip, placeholder: "blur" as const } : {}),
  };
};

const mapAuthorAvatar = (
  author: AuthorProjection,
): Featured1UpAvatarProps | undefined => {
  const firstName = stegaClean(author.firstName ?? "").trim() || undefined;
  const lastName = stegaClean(author.lastName ?? "").trim() || undefined;
  if (!firstName && !lastName) {
    return undefined;
  }
  return {
    firstName,
    lastName,
    image: author.headshot ?? undefined,
  };
};

type SanityRelatedStory = NonNullable<
  SanityFeatured1UpPackage["relatedStoriesItems"]
>[number];

const mapRelatedStory = (
  story: SanityRelatedStory,
): NonNullable<Featured1UpProps["relatedStories"]>[number] | null => {
  const base = mapArticleCardBase(story);
  if (!base) {
    return null;
  }
  return {
    title: base.title,
    link: { href: base.href },
    authors: base.authors,
    image: mapImage(story.heroImage, relatedStoryImageMaxSize) ?? undefined,
  };
};

const mapFeaturedArticle = (
  featuredItem: SanityArticle,
  overrideHeroImage: SanityFeatured1UpPackage["overrideHeroImage"],
): Featured1UpProps["featured"] | null => {
  const base = mapArticleCardBase(featuredItem);
  if (!base) {
    return null;
  }

  const image = mapImage(
    overrideHeroImage ?? featuredItem.heroImage,
    featuredImageMaxSize,
  );
  if (!image) {
    return null;
  }

  const firstAuthor = featuredItem.byline?.authors?.[0];

  return {
    title: base.title,
    link: { href: base.href },
    image,
    authors: base.authors,
    eyebrow: mapArticleCardEyebrow(featuredItem.topics),
    avatar: firstAuthor ? mapAuthorAvatar(firstAuthor) : undefined,
  };
};

export const mapFeatured1UpContentPackageToProps = (
  pkg: SanityFeatured1UpPackage,
): Featured1UpProps | null => {
  if (!pkg.featuredItem) {
    return null;
  }

  const featured = mapFeaturedArticle(pkg.featuredItem, pkg.overrideHeroImage);
  if (!featured) {
    return null;
  }

  const relatedStories = (pkg.relatedStoriesItems ?? [])
    .map(mapRelatedStory)
    .filter((s): s is NonNullable<typeof s> => s !== null);

  return {
    featured,
    relatedStories: relatedStories.length > 0 ? relatedStories : undefined,
  };
};
