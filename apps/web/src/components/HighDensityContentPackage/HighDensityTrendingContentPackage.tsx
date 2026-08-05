import { Suspense } from "react";
import { stegaClean } from "next-sanity";

import type { HighDensityRecommendationScenarios } from "@nr/recombee/recommend-high-density-item-ids";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import { HighDensityContentPackage } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import { fetchHighDensityRecommendations } from "@/lib/recombee/high-density-recommendations";
import { SHARED_RECOMBEE_USER_ID } from "@/lib/recombee/shared-recombee-user";

const TRENDING_CACHE_TAG = "high-density-trending";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

export type HighDensityTrendingData = Extract<
  ContentPackage,
  { _type: "highDensityTrendingContentPackage" }
>;

type HighDensityTrendingContentPackageProps = Readonly<{
  contentPackage: HighDensityTrendingData;
}>;

type TrendingRecommendationsRequest = Readonly<{
  label: string;
  scenarios: HighDensityRecommendationScenarios;
}>;

/**
 * A high-density package filled by shared, non-personalized Recombee
 * recommendations. Streams in behind Suspense so an uncached Recombee round
 * trip never blocks the page.
 */
export function HighDensityTrendingContentPackage({
  contentPackage,
}: HighDensityTrendingContentPackageProps) {
  const label = contentPackage.sectionLabel;
  const articles = stegaClean(contentPackage.articleScenarioId);
  const video = stegaClean(contentPackage.videoScenarioId);
  if (!label || !articles || !video) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <RecommendedHighDensitySection
        label={label}
        scenarios={{ articles, video }}
      />
    </Suspense>
  );
}

async function RecommendedHighDensitySection({
  label,
  scenarios,
}: TrendingRecommendationsRequest) {
  const props = await resolveTrendingRecommendations({ label, scenarios });
  return props == null ? null : <HighDensityContentPackage {...props} />;
}

async function resolveTrendingRecommendations({
  label,
  scenarios,
}: TrendingRecommendationsRequest) {
  try {
    return await fetchHighDensityRecommendations({
      userId: SHARED_RECOMBEE_USER_ID,
      scenarios,
      label,
      cacheTagStrategy: { kind: "tag", tag: TRENDING_CACHE_TAG },
      includeRecommIds: false,
    });
  } catch (error) {
    // A recommendations-service failure must not take down the page.
    // eslint-disable-next-line no-console
    console.error(
      "High density trending recommendations failed; omitting the package.",
      error,
    );
    return null;
  }
}
