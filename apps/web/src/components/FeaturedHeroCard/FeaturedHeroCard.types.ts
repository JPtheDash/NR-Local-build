import type { PortableTextProps } from "@portabletext/react";

import type { ImageProps } from "@/components/Image/Image";

import type { BylineAuthor } from "@/components/ui/byline/byline";

/** A dek is Portable Text: an array of blocks plus custom objects (e.g. video embeds). */
export type DekValue = Extract<
  NonNullable<PortableTextProps["value"]>,
  readonly unknown[]
>;

export type FeaturedHeroCardSize = "lg" | "sm";

export type FeaturedHeroMediaType = "article" | "audio" | "video";

export type FeaturedHeroImagePosition = "above" | "below";

export type FeaturedHeroImageAspectRatio = "square" | "3/2";

export type FeaturedHeroRelatedStory = Readonly<{
  title: string;
  href: string;
  authors: BylineAuthor[];
  eyebrow?: string;
  eyebrowHref?: string;
  image?: ImageProps;
}>;

/** Renders the first story alone, or the first two as a pair when length ≥ 2. */
export type FeaturedHeroRelatedStoriesProp =
  readonly FeaturedHeroRelatedStory[];
