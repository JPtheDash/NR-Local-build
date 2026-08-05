import type { RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT } from "@nr/sanity/types";

import type { StickyAdContentPackageProps } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { mapStickyAdArticle } from "@/sanity/map-sticky-ad-content-package";

export type MostPopularArticle =
  NonNullable<RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT>;

const MOST_POPULAR_ITEM_COUNT = 6;

type MapMostPopularContentPackageOptions = Readonly<{
  articles: readonly MostPopularArticle[];
  label: string;
}>;

/**
 * Adapts hydrated article recommendations into the sticky-ad package layout,
 * keeping only the first items that survive hydration and image mapping.
 */
export function mapMostPopularContentPackage({
  articles,
  label,
}: MapMostPopularContentPackageOptions): StickyAdContentPackageProps | null {
  const items = articles
    .flatMap((article) => {
      const mapped = mapStickyAdArticle(article);
      return mapped ? [mapped] : [];
    })
    .slice(0, MOST_POPULAR_ITEM_COUNT);

  if (items.length === 0) {
    return null;
  }

  return { items, label };
}
