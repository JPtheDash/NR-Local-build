/**
 * Per-user/per-content tag for invalidating every cached high-density result
 * that contained an item after that user interacts with it.
 */
export const highDensityRecommendationsContentCacheTag = (
  userId: string,
  contentId: string,
): string => `high-density-recommendations:${userId}:${contentId}`;
