import type { InlineRecirculationCard } from "@/components/ArticlePage/article-template-data";

import type { ArticleBodyValue } from "./ArticleBody";
import { isParagraphBlock } from "./is-paragraph-block";

export type InlineRecirculationBlock = Readonly<{
  _type: "inlineRecirculation";
  _key: "inline-recirculation-placeholder";
  articles: InlineRecirculationCard[];
}>;

export type ArticleBodyValueWithInlineRecirculation = readonly (
  ArticleBodyValue[number] | InlineRecirculationBlock
)[];

const INLINE_RECIRCULATION_PARAGRAPH_THRESHOLD = 5;

export const insertInlineRecirculation = (
  bodyCopy: ArticleBodyValue,
  articles: InlineRecirculationCard[],
): ArticleBodyValueWithInlineRecirculation => {
  if (articles.length === 0) {
    return bodyCopy;
  }

  const paragraphIndexes = bodyCopy.reduce<readonly number[]>(
    (indexes, block, index) =>
      isParagraphBlock(block) ? [...indexes, index] : indexes,
    [],
  );

  if (paragraphIndexes.length === 0) {
    return bodyCopy;
  }

  const insertBeforeIndex =
    paragraphIndexes.length >= INLINE_RECIRCULATION_PARAGRAPH_THRESHOLD
      ? paragraphIndexes[INLINE_RECIRCULATION_PARAGRAPH_THRESHOLD - 1] + 1
      : (paragraphIndexes.at(-1) ?? bodyCopy.length);

  const inlineRecirculationBlock: InlineRecirculationBlock = {
    _type: "inlineRecirculation",
    _key: "inline-recirculation-placeholder",
    articles,
  };

  return [
    ...bodyCopy.slice(0, insertBeforeIndex),
    inlineRecirculationBlock,
    ...bodyCopy.slice(insertBeforeIndex),
  ];
};
