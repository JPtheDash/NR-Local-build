import type { LinkProps } from "next/link";

import type { ImageProps } from "@/components/Image/Image";
import type { BylineAuthor } from "@/components/ui/byline/byline";

// Source resolution for a recommended card's thumbnail: 2x the 80px square
// (size-20) that FastAndSlowPackageCard (size="sm") renders, for crisp 2x DPR.
// Shared by the Recombee and Sanity-fallback mappers so both stay in sync.
export const RECOMMENDED_CARD_IMAGE_SIZE = 160;

// The data contract for a recommended article card. Owned by the data layer so
// producers (Recombee, the Sanity fallback) and the rendering component depend
// on it without the data layer reaching up into a feature component.
export type RecommendedArticle = Readonly<{
  title: string;
  href: LinkProps["href"];
  image: ImageProps;
  authors?: BylineAuthor[];
}>;

export type RecommendedArticles = readonly RecommendedArticle[];
