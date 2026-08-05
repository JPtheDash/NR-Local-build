import { LowDensityContentPackage } from "@/components/LowDensityContentPackage/LowDensityContentPackage";
import { LowDensityImageTextContentPackage } from "@/components/LowDensityImageTextContentPackage/LowDensityImageTextContentPackage";
import { sanityImageToProps } from "@/sanity/image";
import {
  fetchLowDensityDynamicArticles,
  lowDensityFilters,
} from "@/sanity/low-density-dynamic-articles";
import type { LowDensityContentPackageData } from "@/sanity/map-low-density-content-package";
import { mapLowDensityContentPackage } from "@/sanity/map-low-density-content-package";
import type { LowDensityImageTextContentPackageData } from "@/sanity/map-low-density-image-text-content-package";
import { mapLowDensityImageTextContentPackage } from "@/sanity/map-low-density-image-text-content-package";

export type LowDensityContentPackageServerData = LowDensityContentPackageData &
  LowDensityImageTextContentPackageData;

type LowDensityContentPackageServerProps = Readonly<{
  contentPackage: LowDensityContentPackageServerData;
}>;

/**
 * The one place a low density package picks its renderer, so every surface
 * that hosts one stays in step as variants are added. Image & text authors its
 * items inline and gets its own ruled layout; the rest are reference-backed
 * card variants that may also be topped up from their filters.
 *
 * The backfill fetch is cached, so no Suspense boundary is needed.
 */
export async function LowDensityContentPackageServer({
  contentPackage,
}: LowDensityContentPackageServerProps) {
  const imageTextProps = mapLowDensityImageTextContentPackage(
    contentPackage,
    sanityImageToProps,
  );
  if (imageTextProps != null) {
    return <LowDensityImageTextContentPackage {...imageTextProps} />;
  }

  const filters = lowDensityFilters(contentPackage);
  const dynamicArticles =
    filters == null ? [] : await fetchLowDensityDynamicArticles(filters);

  const props = mapLowDensityContentPackage(
    contentPackage,
    sanityImageToProps,
    dynamicArticles,
  );

  return props == null ? null : <LowDensityContentPackage {...props} />;
}
