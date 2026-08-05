import type { ArticleBodyValue } from "./ArticleBody";
import { isParagraphBlock } from "./is-paragraph-block";

// How many paragraphs a locked article's teaser shows before the paywall
// banner — no other portable text block types (images, embeds, pull quotes,
// etc.) are included, even if they'd otherwise appear before this count.
export const TEASER_PARAGRAPH_COUNT = 3;

export const truncateToParagraphs = (
  bodyCopy: ArticleBodyValue,
  maxParagraphs: number,
): ArticleBodyValue =>
  bodyCopy.filter(isParagraphBlock).slice(0, maxParagraphs);
