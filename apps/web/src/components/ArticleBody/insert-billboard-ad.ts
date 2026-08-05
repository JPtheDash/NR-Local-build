import type { ParagraphLikeBlock } from "./is-paragraph-block";
import { isParagraphBlock } from "./is-paragraph-block";

export type AdPlaceholderBlock = Readonly<{
  _type: "adPlaceholder";
  _key: string;
}>;

const AD_PARAGRAPH_THRESHOLD = 10;

const BILLBOARD_AD_BLOCK: AdPlaceholderBlock = {
  _type: "adPlaceholder",
  _key: "billboard-ad-placeholder",
};

export const insertBillboardAd = <T extends ParagraphLikeBlock>(
  bodyCopy: readonly T[],
): readonly (T | AdPlaceholderBlock)[] => {
  const paragraphIndexes = bodyCopy.reduce<readonly number[]>(
    (indexes, block, index) =>
      isParagraphBlock(block) ? [...indexes, index] : indexes,
    [],
  );

  if (paragraphIndexes.length === 0) {
    return bodyCopy;
  }

  const insertBeforeIndex =
    paragraphIndexes.length >= AD_PARAGRAPH_THRESHOLD
      ? paragraphIndexes[AD_PARAGRAPH_THRESHOLD - 1] + 1
      : (paragraphIndexes.at(-1) ?? bodyCopy.length);

  return [
    ...bodyCopy.slice(0, insertBeforeIndex),
    BILLBOARD_AD_BLOCK,
    ...bodyCopy.slice(insertBeforeIndex),
  ];
};
