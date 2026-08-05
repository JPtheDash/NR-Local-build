import { describe, expect, it } from "vitest";

import type { ArticleBodyValue } from "./ArticleBody";
import { truncateToParagraphs } from "./truncate-to-paragraphs";

const paragraph = (key: string, text: string): ArticleBodyValue[number] => ({
  _type: "block",
  _key: key,
  style: "normal",
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
  markDefs: [],
});

const heading = (key: string, text: string): ArticleBodyValue[number] => ({
  _type: "block",
  _key: key,
  style: "h2",
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
  markDefs: [],
});

const inlineImage = (key: string): ArticleBodyValue[number] => ({
  _type: "inlineImage",
  _key: key,
  image: null,
});

describe("truncateToParagraphs", () => {
  it("keeps only the first N paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
    ];

    const result = truncateToParagraphs(bodyCopy, 3);

    expect(result.map((block) => block._key)).toEqual(["p1", "p2", "p3"]);
  });

  it("drops non-paragraph blocks entirely, even ones before the Nth paragraph", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      heading("h1", "A heading"),
      inlineImage("img1"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
    ];

    const result = truncateToParagraphs(bodyCopy, 3);

    expect(result.map((block) => block._key)).toEqual(["p1", "p2", "p3"]);
  });

  it("returns fewer than N paragraphs when the article has fewer", () => {
    const bodyCopy: ArticleBodyValue = [paragraph("p1", "one")];

    const result = truncateToParagraphs(bodyCopy, 3);

    expect(result.map((block) => block._key)).toEqual(["p1"]);
  });

  it("returns an empty array when there are no paragraphs at all", () => {
    const bodyCopy: ArticleBodyValue = [heading("h1", "A heading")];

    expect(truncateToParagraphs(bodyCopy, 3)).toEqual([]);
  });
});
