import { describe, expect, it } from "vitest";

import type { ArticleBodyValue } from "./ArticleBody";
import { insertBillboardAd } from "./insert-billboard-ad";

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

describe("insertBillboardAd", () => {
  it("inserts the ad immediately before the last paragraph when there are fewer than 10 paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
    ];

    const result = insertBillboardAd(bodyCopy);

    expect(result).toHaveLength(5);
    expect(result[3]._type).toBe("adPlaceholder");
    expect(result[2]._key).toBe("p3");
    expect(result[4]._key).toBe("p4");
  });

  it("inserts the ad after the 10th paragraph when there are exactly 10 paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
      paragraph("p5", "five"),
      paragraph("p6", "six"),
      paragraph("p7", "seven"),
      paragraph("p8", "eight"),
      paragraph("p9", "nine"),
      paragraph("p10", "ten"),
    ];

    const result = insertBillboardAd(bodyCopy);

    expect(result).toHaveLength(11);
    expect(result[10]._type).toBe("adPlaceholder");
  });

  it("inserts only one ad, right after the 10th paragraph, when there are more than 10 paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
      paragraph("p5", "five"),
      paragraph("p6", "six"),
      paragraph("p7", "seven"),
      paragraph("p8", "eight"),
      paragraph("p9", "nine"),
      paragraph("p10", "ten"),
      paragraph("p11", "eleven"),
      paragraph("p12", "twelve"),
    ];

    const result = insertBillboardAd(bodyCopy);

    expect(
      result.filter((block) => block._type === "adPlaceholder"),
    ).toHaveLength(1);
    expect(result[10]._type).toBe("adPlaceholder");
    expect(result[9]._key).toBe("p10");
    expect(result[11]._key).toBe("p11");
  });

  it("does not insert an ad when there are no paragraphs", () => {
    const bodyCopy: ArticleBodyValue = [heading("h1", "A heading")];

    const result = insertBillboardAd(bodyCopy);

    expect(result).toEqual(bodyCopy);
  });

  it("counts the dropcap lead paragraph as a paragraph", () => {
    const bodyCopy: ArticleBodyValue = [
      dropcapParagraph("lead", "lead paragraph"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
    ];

    const result = insertBillboardAd(bodyCopy);

    expect(result).toHaveLength(5);
    expect(result[3]._type).toBe("adPlaceholder");
  });

  it("does not count list items styled as normal blocks toward the paragraph count", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
      bulletListItem("li1", "an item"),
    ];

    const result = insertBillboardAd(bodyCopy);

    expect(result).toHaveLength(6);
    expect(result[3]._type).toBe("adPlaceholder");
    expect(result.at(-1)?._key).toBe("li1");
  });

  it("does not count headings toward the paragraph count", () => {
    const bodyCopy: ArticleBodyValue = [
      paragraph("p1", "one"),
      heading("h1", "A heading"),
      paragraph("p2", "two"),
      paragraph("p3", "three"),
      paragraph("p4", "four"),
    ];

    const result = insertBillboardAd(bodyCopy);

    expect(result).toHaveLength(6);
    expect(result[4]._type).toBe("adPlaceholder");
  });
});
