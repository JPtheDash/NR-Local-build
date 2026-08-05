import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";

import { getRecombeeUserId } from "@/lib/recombee/recombee-user-id";
import type { RecommendedArticles } from "@/lib/recombee/recommended-article";
import { fetchRecommendedArticles } from "@/lib/recombee/recommended-articles";
import { getEnabledScenario } from "@/lib/recombee/scenario";

export type HomePageRecommendationsFlag =
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["recommendationsFlag"];

// How many recommendations to request from Recombee.
const RECOMMENDED_ARTICLE_COUNT = 3;

type ResolveOptions = Readonly<{
  flag: HomePageRecommendationsFlag;
  fallback: RecommendedArticles | null;
}>;

/**
 * The homepage "Recommended for you" list: Recombee picks when the flag is on
 * and a scenario is set, otherwise (and on any Recombee shortfall) the curated
 * recommendations on the package.
 */
export async function resolveHomePageRecommendedArticles({
  flag,
  fallback,
}: ResolveOptions): Promise<RecommendedArticles | null> {
  const scenario = getEnabledScenario(flag);
  if (scenario == null) {
    return fallback;
  }
  if (scenario.type !== "items-to-user") {
    // The homepage list has no context item or search query, so only an
    // items-to-user scenario can serve it.
    // eslint-disable-next-line no-console
    console.error(
      "Home page recommendations require an items-to-user scenario; using curated fallback.",
      scenario,
    );
    return fallback;
  }

  const userId = await getRecombeeUserId();

  try {
    const recommended = await fetchRecommendedArticles({
      userId,
      scenario: scenario.id,
      count: RECOMMENDED_ARTICLE_COUNT,
    });
    if (recommended && recommended.length > 0) {
      return recommended;
    }
  } catch (error) {
    // A recommendations-service failure must not take down the section.
    // eslint-disable-next-line no-console
    console.error(
      "Home page Recombee recommendations failed; using curated fallback.",
      error,
    );
  }

  return fallback;
}
