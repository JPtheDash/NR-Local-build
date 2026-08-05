import type { InlineRecirculationCard } from "@/components/ArticlePage/article-template-data";

import type { ArticleBodyValue } from "./ArticleBody";

const block = (
  key: string,
  text: string,
  style:
    | "normal"
    | "dropcap"
    | "footnote"
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "blockquote",
  extra: Partial<Extract<ArticleBodyValue[number], { _type: "block" }>> = {},
): ArticleBodyValue[number] => ({
  _type: "block",
  _key: key,
  style,
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
  markDefs: [],
  ...extra,
});

export const articleBodyValueFixture: ArticleBodyValue = [
  block(
    "lead",
    "It's been an enjoyable online phenomenon to see World Cup tourists marvel at America.",
    "dropcap",
  ),
  block("h1", "Optional standard header", "h1"),
  block("h2-1", "Optional section title", "h2"),
  block("h2-2", "Optional section title", "h2"),
  block("h3", "A finer-grained heading", "h3"),
  block("h4", "The smallest heading", "h4"),
  block(
    "para",
    "These soccer fans are discovering the real America and are finding it's a pretty great place.",
    "normal",
  ),
  {
    _type: "block",
    _key: "marks",
    style: "normal",
    children: [
      { _type: "span", _key: "m1", text: "Bold, ", marks: ["strong"] },
      { _type: "span", _key: "m2", text: "italic, ", marks: ["em"] },
      { _type: "span", _key: "m3", text: "underlined, ", marks: ["underline"] },
      {
        _type: "span",
        _key: "m4",
        text: "struck, ",
        marks: ["strike-through"],
      },
      { _type: "span", _key: "m5", text: "and linked", marks: ["webathon"] },
      { _type: "span", _key: "m6", text: " text.", marks: [] },
    ],
    markDefs: [
      { _type: "link", _key: "webathon", href: "https://example.com/webathon" },
    ],
  },
  {
    _type: "pullQuote",
    _key: "pull-quote",
    quote: "Freedom is never more than one generation away from extinction.",
    attribution: "Ronald Reagan",
    subCopy: "Remarks to the Phoenix Chamber of Commerce, 1961",
  },
  {
    _type: "block",
    _key: "li1",
    style: "normal",
    listItem: "bullet",
    level: 1,
    children: [
      { _type: "span", _key: "li1-span", text: "First takeaway", marks: [] },
    ],
    markDefs: [],
  },
  {
    _type: "block",
    _key: "li2",
    style: "normal",
    listItem: "bullet",
    level: 1,
    children: [
      { _type: "span", _key: "li2-span", text: "Second takeaway", marks: [] },
    ],
    markDefs: [],
  },
  {
    _type: "block",
    _key: "num1",
    style: "normal",
    listItem: "number",
    level: 1,
    children: [
      { _type: "span", _key: "num1-span", text: "Step one", marks: [] },
    ],
    markDefs: [],
  },
  {
    _type: "block",
    _key: "smallcaps-inline",
    style: "normal",
    children: [
      { _type: "span", _key: "sc1", text: "We here at ", marks: [] },
      {
        _type: "span",
        _key: "sc2",
        text: "National Review",
        marks: ["smallcaps"],
      },
      {
        _type: "span",
        _key: "sc3",
        text: " are a great newspaper for Storybook and tests.",
        marks: [],
      },
    ],
    markDefs: [],
  },
  block(
    "footnote-block",
    "Source: an example footnote for Storybook and tests.",
    "footnote",
  ),
];

export const articleBodyValueWithSixParagraphsFixture: ArticleBodyValue = [
  block("lead", "The lead paragraph.", "dropcap"),
  block("p2", "The second paragraph.", "normal"),
  block("p3", "The third paragraph.", "normal"),
  block("p4", "The fourth paragraph.", "normal"),
  block("p5", "The fifth paragraph.", "normal"),
  block("p6", "The sixth paragraph.", "normal"),
];

export const inlineRecirculationFixture: InlineRecirculationCard[] = [
  {
    _id: "related-1",
    title: "The Case for Missile Defense",
    href: "/article/the-case-for-missile-defense",
    authors: [],
  },
  {
    _id: "related-2",
    title: "Why Alliances Still Matter",
    href: "/article/why-alliances-still-matter",
    authors: [],
  },
];
