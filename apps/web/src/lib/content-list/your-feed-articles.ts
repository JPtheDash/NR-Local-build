import type {
  FEED_PAGE_SETTINGS_QUERY_RESULT,
  GLOBAL_SETTINGS_QUERY_RESULT,
} from "@nr/sanity/types";

import { fetchArticleHitsByIds } from "@/lib/content-list/articles-by-ids";
import { fetchLatestArticlesPage } from "@/lib/content-list/latest-articles";
import type { ContentListPageOptions } from "@/lib/content-list/list-paging";
import type { ContentListPage } from "@/lib/content-search/types";
import { isRecombeeConfigured } from "@/lib/recombee/client";
import { recommendNextItemIds } from "@/lib/recombee/recommend";
import { appendRecommId } from "@/lib/recombee/recommended-articles";
import type { RecombeeScenario } from "@/lib/recombee/scenario";
import {
  getEnabledScenario,
  recommendScenarioItemIds,
} from "@/lib/recombee/scenario";

type UserFeedRecommendationsFlag =
  NonNullable<FEED_PAGE_SETTINGS_QUERY_RESULT>["userFeedFlag"];
type UserFeedSearchFlag =
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["userFeedSearchFlag"];

type YourFeedPageOptions = ContentListPageOptions &
  Readonly<{
    userId: string;
    feedRecommendationsFlag: UserFeedRecommendationsFlag;
    feedSearchFlag: UserFeedSearchFlag;
    recommId?: string;
  }>;

type FetchRecombeeIdsOptions = Readonly<{
  userId: string;
  query: string;
  count: number;
  scenario: RecombeeScenario;
  page: number;
  recommId?: string;
}>;

const fetchRecombeeIds = async ({
  userId,
  query,
  count,
  scenario,
  page,
  recommId,
}: FetchRecombeeIdsOptions) => {
  if (recommId && page > 0) {
    return recommendNextItemIds({ recommId, count });
  }
  return recommendScenarioItemIds({
    scenario,
    userId,
    count,
    query: query === "" ? undefined : query,
  });
};

/**
 * One page of the personalized feed: the Recombee user-feed scenario (which
 * factors the follow sets pushed as user properties) when the flag is on,
 * falling back to the chronological list — the same data as The Latest tab —
 * when the flag is off, Recombee is unavailable, errors, or comes up empty.
 *
 * Never cached: the feed is refetched on every page load by design. Typed
 * queries use the dedicated Recombee Search Items scenario, with the
 * chronological index remaining the fallback for either path.
 */
export async function fetchYourFeedPage({
  userId,
  feedRecommendationsFlag,
  feedSearchFlag,
  query,
  page,
  hitsPerPage,
  recommId,
}: YourFeedPageOptions): Promise<ContentListPage> {
  // Typed queries used the Search Items endpoint before the type field
  // existed, so the search flag falls back to it when no type is saved.
  const scenario =
    query === ""
      ? getEnabledScenario(feedRecommendationsFlag)
      : getEnabledScenario(feedSearchFlag, "search-items");
  if (scenario == null || !isRecombeeConfigured()) {
    return fetchLatestArticlesPage({ query, page, hitsPerPage });
  }

  try {
    const recommended = await fetchRecombeeIds({
      userId,
      query,
      count: hitsPerPage,
      scenario,
      page,
      recommId,
    });

    if (page === 0 && recommended.ids.length === 0) {
      return await fetchLatestArticlesPage({ query, page, hitsPerPage });
    }

    const hydrated = await fetchArticleHitsByIds({ ids: recommended.ids });
    const hits = hydrated.map((hit) => ({
      ...hit,
      href: appendRecommId(hit.href, recommended.recommId),
    }));
    const isLastPage = recommended.ids.length < hitsPerPage;

    return {
      hits,
      page,
      nbPages: isLastPage ? page + 1 : page + 2,
      nbHits: page * hitsPerPage + hits.length + (isLastPage ? 0 : 1),
      hitsPerPage,
      recommId: recommended.recommId,
    };
  } catch (error) {
    // A recommendations-service failure must not take down the feed.
    // eslint-disable-next-line no-console
    console.error(
      "Your Feed Recombee request failed; serving the latest list.",
      error,
    );
    return fetchLatestArticlesPage({ query, page, hitsPerPage });
  }
}
