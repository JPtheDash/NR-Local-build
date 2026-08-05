import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { getPublishedId } from "@sanity/client/csm";
import { unstable_rethrow } from "next/navigation";

import type { HighDensityContentPackageProps } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import { fetchHighDensityRecommendations } from "@/lib/recombee/high-density-recommendations";
import { getRecombeeUserId } from "@/lib/recombee/recombee-user-id";
import type { RecombeeScenarioType } from "@/lib/recombee/scenario";

export type SlowArticleYouMayAlsoLikeFlag =
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["slowArticleYouMayAlsoLike"];

export type SlowArticleYouMayAlsoLikeScenarios = Readonly<{
  articles: string;
  video: string;
  type: RecombeeScenarioType;
}>;

export const getSlowArticleYouMayAlsoLikeScenarios = (
  flag: SlowArticleYouMayAlsoLikeFlag,
): SlowArticleYouMayAlsoLikeScenarios | null =>
  flag?.enableRecombeeRecommendations &&
  flag.recombeeArticleScenarioId &&
  flag.recombeeVideoScenarioId
    ? {
        articles: flag.recombeeArticleScenarioId,
        video: flag.recombeeVideoScenarioId,
        type: flag.recombeeScenarioType ?? "items-to-user",
      }
    : null;

export async function resolveSlowArticleYouMayAlsoLike({
  scenarios,
  articleId,
  label,
}: Readonly<{
  scenarios: SlowArticleYouMayAlsoLikeScenarios;
  articleId: string;
  label: string;
}>): Promise<HighDensityContentPackageProps | null> {
  if (scenarios.type === "search-items") {
    // eslint-disable-next-line no-console
    console.error(
      "Slow article You May Also Like scenarios are search-items, but this placement has no search query.",
      { scenarios },
    );
    return null;
  }

  try {
    const userId = await getRecombeeUserId();
    return await fetchHighDensityRecommendations({
      userId,
      scenarios: { articles: scenarios.articles, video: scenarios.video },
      label,
      contextItemId:
        scenarios.type === "items-to-item"
          ? // Recombee only knows published documents.
            getPublishedId(articleId)
          : undefined,
      cacheTagStrategy: { kind: "user-content" },
    });
  } catch (error) {
    // Swallowing the prerender-abort rejection from auth()/cookies() would
    // bake an empty section into the static shell instead of a dynamic hole.
    unstable_rethrow(error);
    // eslint-disable-next-line no-console
    console.error("Slow article You May Also Like resolution failed.", {
      scenarios,
      error,
    });
  }

  return null;
}
