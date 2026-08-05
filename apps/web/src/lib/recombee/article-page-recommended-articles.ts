import type {
  GLOBAL_SETTINGS_QUERY_RESULT,
  RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT,
} from "@nr/sanity/types";
import { getPublishedId } from "@sanity/client/csm";
import { cacheLife } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { isRecombeeConfigured } from "@/lib/recombee/client";
import { getRecombeeUserId } from "@/lib/recombee/recombee-user-id";
import { RECOMMENDED_CARD_IMAGE_SIZE } from "@/lib/recombee/recommended-article";
import type {
  RecommendedArticle,
  RecommendedArticles,
} from "@/lib/recombee/recommended-article";
import { appendRecommId } from "@/lib/recombee/recommended-articles";
import type { RecombeeScenario } from "@/lib/recombee/scenario";
import {
  getEnabledScenario,
  recommendScenarioItemIds,
} from "@/lib/recombee/scenario";
import { getPublishedRecommendedArticle } from "@/sanity/get-published-recommended-article";
import { sanityImageToProps } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";

export type ArticlePageRecommendationsFlag =
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["articlePageStandardAndFastRecommendations"];

const RECOMMENDED_ARTICLE_COUNT = 4;

type HydratedRecommendedArticle =
  NonNullable<RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT>;

type ArticlePageRecommendationIds = Readonly<{
  articleIds: string[];
  recommId: string;
}>;

export const getArticlePageRecommendationScenario = (
  flag: ArticlePageRecommendationsFlag,
): RecombeeScenario | null => getEnabledScenario(flag);

const mapArticlePageRecommendation = (
  article: HydratedRecommendedArticle,
  recommId: string,
): RecommendedArticle | null => {
  const base = mapArticleCardBase(article);
  const image = sanityImageToProps(article.heroImage, {
    width: RECOMMENDED_CARD_IMAGE_SIZE,
    height: RECOMMENDED_CARD_IMAGE_SIZE,
  });
  if (!base || !image) {
    return null;
  }

  return {
    title: base.title,
    href: appendRecommId(base.href, recommId),
    image: { ...image, alt: "" },
    authors: base.authors,
  };
};

export async function resolveArticlePageRecommendedArticles(
  scenario: RecombeeScenario,
  articleId: string,
): Promise<RecommendedArticles | null> {
  if (!isRecombeeConfigured() || scenario.id.trim() === "") {
    return null;
  }

  try {
    const userId = await getRecombeeUserId();
    const recommendations = await fetchCachedArticlePageRecommendationIds({
      userId,
      scenario,
      // Recombee only knows published documents.
      articleId: getPublishedId(articleId),
      count: RECOMMENDED_ARTICLE_COUNT,
    });
    const hydrated = await Promise.all(
      recommendations.articleIds.map((recommendedId) =>
        getPublishedRecommendedArticle(recommendedId),
      ),
    );
    const articles = hydrated.flatMap((article) => {
      if (!article) {
        return [];
      }
      const mapped = mapArticlePageRecommendation(
        article,
        recommendations.recommId,
      );
      return mapped ? [mapped] : [];
    });
    return articles.length > 0 ? articles : null;
  } catch (error) {
    // Swallowing the prerender-abort rejection from auth()/cookies() would
    // bake an empty rail into the static shell instead of a dynamic hole.
    unstable_rethrow(error);
    // eslint-disable-next-line no-console
    console.error("Article page recommendation resolution failed.", {
      scenario,
      error,
    });
  }

  return null;
}

async function fetchCachedArticlePageRecommendationIds({
  userId,
  scenario,
  articleId,
  count,
}: Readonly<{
  userId: string;
  scenario: RecombeeScenario;
  articleId: string;
  count: number;
}>): Promise<ArticlePageRecommendationIds> {
  "use cache: remote";
  cacheLife("minutes");

  const { ids, recommId } = await recommendScenarioItemIds({
    scenario,
    userId,
    count,
    itemId: articleId,
  });

  return {
    articleIds: ids,
    recommId,
  };
}
