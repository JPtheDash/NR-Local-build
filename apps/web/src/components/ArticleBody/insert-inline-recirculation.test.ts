import { describe, expect, it } from "vitest";

import type { InlineRecirculationCard } from "@/components/ArticlePage/article-template-data";

import type { ArticleBodyValue } from "./ArticleBody";
import { insertInlineRecirculation } from "./insert-inline-recirculation";

const paragraph = (key: string, text: string): ArticleBodyValue[number] => ({
  _type: "block",
  _key: key,
  style: "normal",
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
  markDefs: [],
});

const dropcapParagraph = (
  key: string,
  text: string,
): ArticleBodyValue[number] => ({
  _type: "block",
  _key: key,
  style: "dropcap",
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

const bulletListItem = (
  key: string,
  text: string,
): ArticleBodyValue[number] => ({
  _type: "block",
  _key: key,
  style: "normal",
  listItem: "bullet",
  level: 1,
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
  markDefs: [],
});

const inlineRecirculationArticle = (
  id: string,
  title: string,
): InlineRecirculationCard => ({
  _id: id,
  title,
  href: `/article/${id}`,
  authors: [],
});

const twoInlineRecirculationArticles: InlineRecirculationCard[] = [
  inlineRecirculationArticle("related-1", "Related One"),
  inlineRecirculationArticle("related-2", "Related Two"),
];

describe("insertInlineRecirculation", () => {
  it("inserts the block immediately before the last paragraph when there are fewer than 5 paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
    ];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );

    expect(result).toHaveLength(4);
    expect(result[2]._type).toBe("inlineRecirculation");
    expect(result[1]._key).toBe("p2");
    expect(result[3]._key).toBe("p3");
  });

  it("inserts the block after the 5th paragraph when there are exactly 5 paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
      paragraph("p5", "five"),
    ];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );

    expect(result).toHaveLength(6);
    expect(result[5]._type).toBe("inlineRecirculation");
  });

  it("inserts only one block, right after the 5th paragraph, when there are more than 5 paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
      paragraph("p5", "five"),
      paragraph("p6", "six"),
      paragraph("p7", "seven"),
    ];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );

    expect(
      result.filter((block) => block._type === "inlineRecirculation"),
    ).toHaveLength(1);
    expect(result[5]._type).toBe("inlineRecirculation");
    expect(result[4]._key).toBe("p5");
    expect(result[6]._key).toBe("p6");
  });

  it("does not insert a block when there are no paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [heading("h1", "A heading")];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );

    expect(result).toEqual(bodyCopy);
  });

  it("does not insert a block when there are no related articles", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
      paragraph("p5", "five"),
    ];

    const result = insertInlineRecirculation(bodyCopy, []);

    expect(result).toEqual(bodyCopy);
  });

  it("counts the dropcap lead paragraph as a paragraph", () => {
    const bodyCopy: ArticleBodyValue = [
      dropcapParagraph("lead", "lead paragraph"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
      paragraph("p5", "five"),
    ];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );

    expect(result).toHaveLength(6);
    expect(result[5]._type).toBe("inlineRecirculation");
  });

  it("does not count list items styled as normal blocks toward the paragraph count", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      bulletListItem("li1", "an item"),
    ];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );

    expect(result).toHaveLength(5);
    expect(result[2]._type).toBe("inlineRecirculation");
    expect(result.at(-1)?._key).toBe("li1");
  });

  it("does not count headings toward the paragraph count", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      heading("h1", "A heading"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
    ];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );

    expect(result).toHaveLength(5);
    expect(result[3]._type).toBe("inlineRecirculation");
  });

  it("carries the passed articles as the block's payload", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
    ];

    const result = insertInlineRecirculation(
      bodyCopy,
      twoInlineRecirculationArticles,
    );
    const relatedBlock = result.find(
      (block) => block._type === "inlineRecirculation",
    );

    expect(relatedBlock).toMatchObject({
      articles: twoInlineRecirculationArticles,
    });
  });
});
