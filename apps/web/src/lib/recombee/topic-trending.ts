import { TOPIC_TRENDING_ARTICLES_QUERY } from "@nr/sanity/queries";
import { cacheLife } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import type { LowDensityContentPackageItem } from "@/components/LowDensityContentPackage/low-density-content-package-types";
import type { RecombeeScenario } from "@/lib/recombee/scenario";
import { recommendScenarioItemIds } from "@/lib/recombee/scenario";
import { SHARED_RECOMBEE_USER_ID } from "@/lib/recombee/shared-recombee-user";
import { buildTopicTrendingFilter } from "@/lib/recombee/topic-trending-filter";
import { sanityImageToProps } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import { sanityFetch } from "@/sanity/live";

// Over-fetch: ids whose articles have since unpublished drop out during
// hydration, and the row needs four survivors.
const TRENDING_REQUEST_COUNT = 12;
const TRENDING_CARD_COUNT = 4;
const TRENDING_IMAGE_BOX = { width: 300, height: 200 } as const;

const hydrateTrendingItems = (
  articles: Awaited<ReturnType<typeof fetchTrendingArticles>>,
  orderedIds: readonly string[],
): LowDensityContentPackageItem[] => {
  const byId = new Map(articles.map((article) => [article._id, article]));

  return orderedIds
    .flatMap((id) => {
      const article = byId.get(id);
      if (!article) {
        return [];
      }

      const base = mapArticleCardBase(article);
      const image = sanityImageToProps(article.heroImage, TRENDING_IMAGE_BOX);
      if (!base || !image) {
        return [];
      }

      return [
        {
          id: base.id,
          kind: "magazine" as const,
          authors: [...base.authors],
          image,
          link: { href: base.href },
          title: base.title,
        },
      ];
    })
    .slice(0, TRENDING_CARD_COUNT);
};

async function fetchTrendingArticles(ids: readonly string[]) {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: TOPIC_TRENDING_ARTICLES_QUERY,
    params: { ids: [...ids] },
    perspective: "published",
    stega: false,
  });

  return data;
}

type FetchTopicTrendingIdsOptions = Readonly<{
  scenario: RecombeeScenario;
  topicId: string;
  count: number;
}>;

// Cached per (scenario, topic) in the platform's remote cache: the row is
// shared by every visitor — the shared user id is a constant, so the key
// cannot vary per user — and the built-in "hours" profile revalidates it
// hourly, serving stale in the meantime. Running the Recombee client inside a
// cache scope also keeps its URL-signing `new Date()` legal during
// prerendering (next-prerender-current-time). A profile must be named because
// this app remaps the default profile to the Sanity Live one
// (next.config.ts), which only revalidates by tag.
async function fetchCachedTopicTrendingIds({
  scenario,
  topicId,
  count,
}: FetchTopicTrendingIdsOptions): Promise<readonly string[]> {
  "use cache: remote";
  cacheLife("hours");

  const { ids } = await recommendScenarioItemIds({
    scenario,
    userId: SHARED_RECOMBEE_USER_ID,
    count,
    itemId: topicId,
    filter: buildTopicTrendingFilter(topicId),
  });

  return ids;
}

export type FetchTopicTrendingOptions = Readonly<{
  scenario: RecombeeScenario;
  topicId: string;
}>;

/**
 * Returns null rather than falling back to unfiltered trending — an empty row
 * is better than showing another topic's articles under this topic's heading.
 */
export async function fetchTopicTrendingItems({
  scenario,
  topicId,
}: FetchTopicTrendingOptions): Promise<LowDensityContentPackageItem[] | null> {
  try {
    const ids = await fetchCachedTopicTrendingIds({
      scenario,
      topicId,
      count: TRENDING_REQUEST_COUNT,
    });

    if (ids.length === 0) {
      return null;
    }

    const items = hydrateTrendingItems(await fetchTrendingArticles(ids), ids);
    return items.length === 0 ? null : items;
  } catch (error) {
    // Swallowing a prerender-abort rejection would bake an empty shell into
    // the static page instead of leaving a dynamic hole for this package.
    unstable_rethrow(error);
    // A recommendations-service failure must not take down the page.
    // eslint-disable-next-line no-console
    console.error(
      "Topic trending recommendations failed; omitting the package.",
      error,
    );
    return null;
  }
}
