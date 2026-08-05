/** Hero image frame width (col-span-6 ~620px) at 2x. */
export const featuredHeroHeroImageMaxWidth = 620 * 2;

/** Hero card uses square or 3/2 aspect — square is the taller case so use that as the cap. */
export const featuredHeroHeroImageMaxHeight = featuredHeroHeroImageMaxWidth;

/** Card image frame width (col-span-3 ~310px) at 2x. */
export const featuredHeroCardImageMaxWidth = 310 * 2;

/** Cards use 16/9 aspect at max display width. */
export const featuredHeroCardImageMaxHeight = Math.round(
  (featuredHeroCardImageMaxWidth * 9) / 16,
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
