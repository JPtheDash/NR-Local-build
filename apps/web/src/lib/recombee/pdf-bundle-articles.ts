import { recommendArticles } from "@nr/recombee/recommend-articles";
import { cacheLife } from "next/cache";

import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";
import type { RecommendedArticle } from "@/lib/recombee/recommended-article";
import { mapRecommendationsToArticles } from "@/lib/recombee/recommended-articles";

export type PdfBundleArticle = RecommendedArticle & Readonly<{ id: string }>;

export type PdfBundlePreview = Readonly<{
  articles: PdfBundleArticle[];
  // Echoed into the checkout session so the purchase can be attributed to
  // this recommendation response.
  recommId: string;
}>;

type FetchPdfBundlePreviewOptions = Readonly<{
  userId: string;
  scenario: string;
  count: number;
}>;

/**
 * The personalized article set offered as a PDF bundle. Unlike the card-only
 * recommendation lists, each entry keeps its Recombee item id (the Sanity
 * article _id) so the purchased bundle can be pinned to exactly this set.
 */
export async function fetchPdfBundlePreview({
  userId,
  scenario,
  count,
}: FetchPdfBundlePreviewOptions): Promise<PdfBundlePreview | null> {
  if (scenario === "" || !isRecombeeConfigured()) {
    return null;
  }
  return fetchCachedPdfBundlePreview({ userId, scenario, count });
}

// Cached per (userId, scenario) in the platform's remote cache, capping
// Recombee at ~one call per user per minute — and keeping the preview stable
// across the page view and the CTA click that pins it.
async function fetchCachedPdfBundlePreview({
  userId,
  scenario,
  count,
}: FetchPdfBundlePreviewOptions): Promise<PdfBundlePreview | null> {
  "use cache: remote";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const { recommendations, recommId } = await recommendArticles({
    client: getRecombeeClient(),
    userId,
    count,
    scenario,
  });

  const articles = recommendations.flatMap((recommendation) => {
    const [article] = mapRecommendationsToArticles([recommendation], recommId);
    return article == null ? [] : [{ ...article, id: recommendation.id }];
  });

  if (articles.length === 0) {
    return null;
  }

  return { articles, recommId };
}
