import type { StandardCardPackageSecondaryArticle } from "@/components/StandardCardPackage/standard-card-package-types";

export const standardCardPackageMaxSecondaryArticles = 4;

/** FeaturedHeroCard lg frame width (636px) at 2x — see FeaturedHeroCard.stories. */
export const standardCardPackageFeaturedImageMaxWidth = 636 * 2;

/** Featured hero 3/2 aspect at max display width. */
export const standardCardPackageFeaturedImageMaxHeight = Math.round(
  (standardCardPackageFeaturedImageMaxWidth * 2) / 3,
);

/** Half of the 636px secondary half, less the 36px gutter, at 2x. */
export const standardCardPackageSecondaryImageMaxWidth = 300 * 2;

/** Card md stacked aspect-video (16/9) at max display width. */
export const standardCardPackageSecondaryImageMaxHeight = Math.round(
  (standardCardPackageSecondaryImageMaxWidth * 9) / 16,
);

export function getConstrainedImageDimensions(
  sourceWidth: number,
  sourceHeight: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  const scale = Math.min(maxWidth / sourceWidth, maxHeight / sourceHeight, 1);

  return {
    width: Math.round(sourceWidth * scale),
    height: Math.round(sourceHeight * scale),
  };
}

export function normalizeStandardCardPackageSecondaryArticles(
  secondaryArticles: readonly StandardCardPackageSecondaryArticle[],
): readonly StandardCardPackageSecondaryArticle[] {
  return secondaryArticles.slice(0, standardCardPackageMaxSecondaryArticles);
}
