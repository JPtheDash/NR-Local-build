import { recommendItemIds } from "@nr/recombee/recommend-item-ids";
import { cacheLife, cacheTag } from "next/cache";

import type { StickyAdContentPackageProps } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";
import { SHARED_RECOMBEE_USER_ID } from "@/lib/recombee/shared-recombee-user";
import { getPublishedRecommendedArticle } from "@/sanity/get-published-recommended-article";
import { mapMostPopularContentPackage } from "@/sanity/map-most-popular-content-package";

const MOST_POPULAR_CACHE_TAG = "most-popular";

// Over-fetch beyond the 6 rendered: ids Recombee still holds for unpublished
// articles fail Sanity hydration and must be backfilled from the surplus.
const MOST_POPULAR_RECOMMENDATION_COUNT = 18;

export type FetchMostPopularRecommendationsOptions = Readonly<{
  label: string;
  scenario: string;
}>;

/**
 * Resolves the shared, non-personalized Most Popular package. Only the
 * Recombee ids are cached by scenario; the label and shared Sanity content
 * stay outside that cache key.
 */
export async function fetchMostPopularRecommendations({
  label,
  scenario,
}: FetchMostPopularRecommendationsOptions): Promise<StickyAdContentPackageProps | null> {
  if (!isRecombeeConfigured() || scenario.trim() === "") {
    return null;
  }

  const ids = await fetchCachedMostPopularRecommendationIds(scenario);
  if (ids.length === 0) {
    return null;
  }

  const hydrated = await Promise.all(
    ids.map((id) => getPublishedRecommendedArticle(id)),
  );
  return mapMostPopularContentPackage({
    articles: hydrated.filter((article) => article !== null),
    label,
  });
}

async function fetchCachedMostPopularRecommendationIds(
  scenario: string,
): Promise<string[]> {
  "use cache: remote";
  cacheLife({ stale: 300, revalidate: 3600, expire: 3600 });
  cacheTag(MOST_POPULAR_CACHE_TAG);

  const { ids } = await recommendItemIds({
    client: getRecombeeClient(),
    userId: SHARED_RECOMBEE_USER_ID,
    count: MOST_POPULAR_RECOMMENDATION_COUNT,
    scenario,
  });
  return ids;
}
