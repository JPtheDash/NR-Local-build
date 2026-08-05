import { Suspense } from "react";
import { stegaClean } from "next-sanity";

import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import { StickyAdContentPackage } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { fetchMostPopularRecommendations } from "@/lib/recombee/most-popular-recommendations";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

export type MostPopularData = Extract<
  ContentPackage,
  { _type: "mostPopularContentPackage" }
>;

type MostPopularContentPackageProps = Readonly<{
  contentPackage: MostPopularData;
}>;

type MostPopularRecommendationsRequest = Readonly<{
  label: string;
  scenario: string;
}>;

/**
 * A sticky-ad package filled by shared, non-personalized Recombee
 * recommendations. Streams in behind Suspense so an uncached Recombee round
 * trip never blocks the page.
 */
export function MostPopularContentPackage({
  contentPackage,
}: MostPopularContentPackageProps) {
  const label = contentPackage.sectionLabel;
  const scenario = stegaClean(contentPackage.scenarioId);
  if (!label || !scenario) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <MostPopularSection label={label} scenario={scenario} />
    </Suspense>
  );
}

async function MostPopularSection({
  label,
  scenario,
}: MostPopularRecommendationsRequest) {
  const props = await resolveMostPopularRecommendations({ label, scenario });
  return props == null ? null : <StickyAdContentPackage {...props} />;
}

async function resolveMostPopularRecommendations({
  label,
  scenario,
}: MostPopularRecommendationsRequest) {
  try {
    return await fetchMostPopularRecommendations({ label, scenario });
  } catch (error) {
    // A recommendations-service failure must not take down the page.
    // eslint-disable-next-line no-console
    console.error(
      "Most popular recommendations failed; omitting the package.",
      error,
    );
    return null;
  }
}
