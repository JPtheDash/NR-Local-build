import { HighDensityContentPackage } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import {
  fetchHighDensityDynamicArticles,
  highDensityFiltersBySlot,
} from "@/sanity/high-density-dynamic-articles";
import type { HighDensityData } from "@/sanity/map-high-density-content-package";
import { mapHighDensityContentPackage } from "@/sanity/map-high-density-content-package";

type HighDensityContentPackageServerProps = Readonly<{
  contentPackage: HighDensityData;
}>;

/**
 * Resolves each slot's dynamic backfill articles, which the package
 * projection no longer carries. The fetch is cached, so no Suspense boundary
 * is needed.
 */
export async function HighDensityContentPackageServer({
  contentPackage,
}: HighDensityContentPackageServerProps) {
  const dynamicArticlesBySlot = await fetchHighDensityDynamicArticles(
    highDensityFiltersBySlot(contentPackage),
  );

  const props = mapHighDensityContentPackage(
    contentPackage,
    dynamicArticlesBySlot,
  );

  return props == null ? null : <HighDensityContentPackage {...props} />;
}
