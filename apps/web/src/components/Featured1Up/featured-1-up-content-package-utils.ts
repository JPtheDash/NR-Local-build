/** Featured image is square (aspect-square) at half page width (col-span-6 ~620px) at 2x. */
export const featured1UpImageMaxWidth = 620 * 2;
export const featured1UpImageMaxHeight = featured1UpImageMaxWidth;

/** Related story thumbnail at sm Card size (~80px) at 2x. */
export const featured1UpRelatedStoryImageMaxWidth = 80 * 2;
export const featured1UpRelatedStoryImageMaxHeight =
  featured1UpRelatedStoryImageMaxWidth;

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
