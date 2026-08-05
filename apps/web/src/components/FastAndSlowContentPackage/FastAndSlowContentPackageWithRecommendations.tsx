import { Suspense } from "react";

import { FastAndSlowContentPackage } from "@/components/FastAndSlowContentPackage/FastAndSlowContentPackage";
import { FastAndSlowRecommendedSection } from "@/components/FastAndSlowContentPackage/FastAndSlowRecommendedSection";
import type { FastAndSlowRecommendedArticles } from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";
import type { FastSlowData } from "@/components/FastAndSlowContentPackage/map-fast-and-slow-content-package";
import {
  mapCuratedRecommendedArticles,
  mapFastAndSlowContentPackage,
} from "@/components/FastAndSlowContentPackage/map-fast-and-slow-content-package";
import type { HomePageRecommendationsFlag } from "@/lib/recombee/home-page-recommended-articles";
import { resolveHomePageRecommendedArticles } from "@/lib/recombee/home-page-recommended-articles";
import {
  cornerSectionId,
  fetchFastSlowCornerArticles,
} from "@/sanity/fast-slow-corner-articles";

type FastAndSlowContentPackageWithRecommendationsProps = Readonly<{
  contentPackage: FastSlowData;
  flag: HomePageRecommendationsFlag;
}>;

/**
 * The Fast & Slow package with its "Recommended for you" column personalized by
 * Recombee. The corner column's articles are fetched here rather than by the
 * page query — see FAST_SLOW_CORNER_ARTICLES_QUERY — and that fetch is cached,
 * so it needs no Suspense boundary of its own. Only the recommendations stream
 * in behind a skeleton, since they read per-request data. Co-located here so
 * any page — not just the home page — can use it.
 */
export async function FastAndSlowContentPackageWithRecommendations({
  contentPackage,
  flag,
}: FastAndSlowContentPackageWithRecommendationsProps) {
  const cornerArticles = await fetchFastSlowCornerArticles(
    cornerSectionId(contentPackage),
  );

  const baseProps = mapFastAndSlowContentPackage(
    contentPackage,
    cornerArticles,
  );
  if (baseProps == null) {
    return null;
  }

  const curated = mapCuratedRecommendedArticles(
    contentPackage.recommendedArticles ?? [],
  );

  return (
    <FastAndSlowContentPackage
      {...baseProps}
      recommendedSection={
        <Suspense
          key="recommended-home-page-section"
          fallback={<FastAndSlowRecommendedSection loading />}
        >
          <RecommendedSection curated={curated} flag={flag} />
        </Suspense>
      }
    />
  );
}

async function RecommendedSection({
  curated,
  flag,
}: Readonly<{
  curated: FastAndSlowRecommendedArticles | null;
  flag: HomePageRecommendationsFlag;
}>) {
  const recommendedArticles = await resolveHomePageRecommendedArticles({
    flag,
    fallback: curated,
  });
  if (recommendedArticles == null) {
    return null;
  }

  return (
    <FastAndSlowRecommendedSection recommendedArticles={recommendedArticles} />
  );
}
