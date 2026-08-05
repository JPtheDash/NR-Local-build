import { describe, expect, it } from "vitest";

import type { ArticleBodyValue } from "@/components/ArticleBody/ArticleBody";

import { buildTableOfContentsItems } from "./build-table-of-contents-items";

const block = (
  key: string,
  text: string,
  style: "normal" | "h2" | "h3",
): ArticleBodyValue[number] => ({
  _type: "block",
  _key: key,
  style,
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
  markDefs: [],
});

describe("buildTableOfContentsItems", () => {
  it("returns an empty list when body copy is nullish", () => {
    expect(buildTableOfContentsItems(null)).toEqual([]);
    expect(buildTableOfContentsItems(undefined)).toEqual([]);
  });

  it("maps each h2 heading to a top-level section", () => {
    const result = buildTableOfContentsItems([
      block("intro", "Intro paragraph", "normal"),
      block("a", "First section", "h2"),
      block("b", "Second section", "h2"),
    ]);

    expect(result).toEqual([
      {
        type: "section",
        label: "First section",
        href: "#heading-a",
        items: [],
      },
      {
        type: "section",
        label: "Second section",
        href: "#heading-b",
        items: [],
      },
    ]);
  });

  it("nests each h3 leaf under the nearest preceding section", () => {
    const result = buildTableOfContentsItems([
      block("a", "First section", "h2"),
      block("a1", "First subsection", "h3"),
      block("a2", "Second subsection", "h3"),
      block("b", "Second section", "h2"),
    ]);

    expect(result).toEqual([
      {
        type: "section",
        label: "First section",
        href: "#heading-a",
        items: [
          { type: "leaf", label: "First subsection", href: "#heading-a1" },
          { type: "leaf", label: "Second subsection", href: "#heading-a2" },
        ],
      },
      {
        type: "section",
        label: "Second section",
        href: "#heading-b",
        items: [],
      },
    ]);
  });

  it("ignores an h3 that appears before any section", () => {
    const result = buildTableOfContentsItems([
      block("orphan", "Orphan subsection", "h3"),
      block("a", "First section", "h2"),
    ]);

    expect(result).toEqual([
      {
        type: "section",
        label: "First section",
        href: "#heading-a",
        items: [],
      },
    ]);
  });

  it("skips headings whose text is empty", () => {
    const result = buildTableOfContentsItems([
      block("a", "", "h2"),
      block("b", "Real section", "h2"),
      block("b1", "", "h3"),
    ]);

    expect(result).toEqual([
      { type: "section", label: "Real section", href: "#heading-b", items: [] },
    ]);
  });
});
