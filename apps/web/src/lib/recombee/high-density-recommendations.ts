import type { HighDensityRecommendationScenarios } from "@nr/recombee/recommend-high-density-item-ids";
import { recommendHighDensityItemIds } from "@nr/recombee/recommend-high-density-item-ids";
import { cacheLife, cacheTag as tagCache } from "next/cache";

import type { HighDensityContentPackageProps } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";
import { highDensityRecommendationsContentCacheTag } from "@/lib/recombee/high-density-recommendations-cache";
import { getPublishedRecommendedArticle } from "@/sanity/get-published-recommended-article";
import { mapRecommendedHighDensityContentPackage } from "@/sanity/map-recommended-high-density-content-package";
import type { RecommendedHighDensityArticle } from "@/sanity/map-recommended-high-density-content-package";

export type HighDensityRecommendationsCacheTagStrategy =
  Readonly<{ kind: "user-content" }> | Readonly<{ kind: "tag"; tag: string }>;

export type FetchHighDensityRecommendationsOptions = Readonly<{
  userId: string;
  scenarios: HighDensityRecommendationScenarios;
  label: string;
  contextItemId?: string;
  cacheTagStrategy: HighDensityRecommendationsCacheTagStrategy;
  /**
   * When false, recommIds are left off links and the video card, so shared
   * (non-personalized) placements don't leak attribution ids into URLs.
   */
  includeRecommIds?: boolean;
}>;

type FetchCachedHighDensityRecommendationIdsOptions = Omit<
  FetchHighDensityRecommendationsOptions,
  "label"
>;

const scenarioIsMissing = ({
  articles,
  video,
}: HighDensityRecommendationScenarios): boolean =>
  articles.trim() === "" || video.trim() === "";

const registerCacheTags = ({
  contentIds,
  strategy,
  userId,
}: Readonly<{
  contentIds: readonly string[];
  strategy: HighDensityRecommendationsCacheTagStrategy;
  userId: string;
}>): void => {
  if (strategy.kind === "tag") {
    tagCache(strategy.tag);
    return;
  }

  if (contentIds.length > 0) {
    tagCache(
      ...contentIds.map((contentId) =>
        highDensityRecommendationsContentCacheTag(userId, contentId),
      ),
    );
  }
};

/**
 * Resolves a fixed 12-article + 1-video high-density package. Only the
 * personalized Recombee ids are cached by user, scenarios, and item context;
 * the label and shared Sanity content stay outside that cache key.
 */
export async function fetchHighDensityRecommendations(
  options: FetchHighDensityRecommendationsOptions,
): Promise<HighDensityContentPackageProps | null> {
  if (
    !isRecombeeConfigured() ||
    scenarioIsMissing(options.scenarios) ||
    (options.cacheTagStrategy.kind === "tag" &&
      options.cacheTagStrategy.tag.trim() === "")
  ) {
    return null;
  }

  const recommendations = await fetchCachedHighDensityRecommendationIds({
    userId: options.userId,
    scenarios: options.scenarios,
    contextItemId: options.contextItemId,
    cacheTagStrategy: options.cacheTagStrategy,
  });
  const contentIds = [
    ...recommendations.articleIds,
    ...(recommendations.videoId ? [recommendations.videoId] : []),
  ];

  if (contentIds.length === 0) {
    return null;
  }

  // Keep shared Sanity hydration outside the personalized cache. Otherwise an
  // outer cache hit would return its complete, hour-old hydrated output without
  // consulting the independently invalidatable per-article entries.
  const hydrated = await Promise.all(
    contentIds.map((contentId) => getPublishedRecommendedArticle(contentId)),
  );
  const data = hydrated.filter((article) => article !== null);
  const byId = new Map(data.map((article) => [article._id, article] as const));
  const articles = recommendations.articleIds.flatMap((id) => {
    const article = byId.get(id);
    return article ? [article] : [];
  });
  const video = recommendations.videoId
    ? (byId.get(recommendations.videoId) ?? null)
    : null;

  const includeRecommIds = options.includeRecommIds ?? true;
  return mapRecommendedHighDensityContentPackage({
    articleRecommId: includeRecommIds ? recommendations.articleRecommId : null,
    articles: articles satisfies RecommendedHighDensityArticle[],
    label: options.label,
    video,
    videoRecommId: includeRecommIds ? recommendations.videoRecommId : null,
  });
}

async function fetchCachedHighDensityRecommendationIds({
  userId,
  scenarios,
  contextItemId,
  cacheTagStrategy,
}: FetchCachedHighDensityRecommendationIdsOptions) {
  "use cache: remote";
  cacheLife({ stale: 300, revalidate: 3600, expire: 3600 });

  const recommendations = await recommendHighDensityItemIds({
    client: getRecombeeClient(),
    userId,
    scenarios,
    contextItemId,
  });
  const contentIds = [
    ...recommendations.articleIds,
    ...(recommendations.videoId ? [recommendations.videoId] : []),
  ];

  registerCacheTags({
    contentIds,
    strategy: cacheTagStrategy,
    userId,
  });
  return recommendations;
}
