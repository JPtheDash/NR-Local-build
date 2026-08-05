import { describe, expect, it } from "vitest";

import type { PortableTextTextBlock } from "./input-types";
import {
  blocksToHtmlParagraph,
  blockToInlineMarkdown,
  escapeHtml,
  escapeMarkdown,
  listRunToHtml,
  listRunToMarkdown,
} from "./rich-text";

describe("escapeHtml", () => {
  it("escapes entities in text", () => {
    expect(escapeHtml('5 < 6 & "quotes"')).toBe(
      "5 &lt; 6 &amp; &quot;quotes&quot;",
    );
  });
});

describe("escapeMarkdown", () => {
  it("escapes exclamation marks", () => {
    expect(escapeMarkdown("Wow! Amazing!")).toBe(String.raw`Wow\! Amazing\!`);
  });

  it("escapes emphasis metacharacters", () => {
    expect(escapeMarkdown("Use ** to multiply, _not_ divide")).toBe(
      String.raw`Use \*\* to multiply, \_not\_ divide`,
    );
  });

  it("escapes backslashes before other specials", () => {
    expect(escapeMarkdown(String.raw`path C:\Users\*`)).toBe(
      String.raw`path C:\\Users\\\*`,
    );
  });

  it("escapes link brackets, backticks, and hashes", () => {
    expect(escapeMarkdown("see [docs] on `main` #5")).toBe(
      String.raw`see \[docs\] on \`main\` \#5`,
    );
  });
});

describe("blocksToHtmlParagraph", () => {
  it("renders strong and em marks", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [
        { _type: "span", text: "Hello " },
        { _type: "span", text: "bold", marks: ["strong"] },
        { _type: "span", text: " and " },
        { _type: "span", text: "italic", marks: ["em"] },
      ],
    };
    expect(blocksToHtmlParagraph(block)).toBe(
      "<p>Hello <strong>bold</strong> and <em>italic</em></p>",
    );
  });

  it("renders code and strike-through, dropping underline", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [
        { _type: "span", text: "mono", marks: ["code"] },
        { _type: "span", text: " gone", marks: ["strike-through"] },
        { _type: "span", text: " plain", marks: ["underline"] },
      ],
    };
    expect(blocksToHtmlParagraph(block)).toBe(
      "<p><code>mono</code><s> gone</s> plain</p>",
    );
  });

  it("renders link annotations with allowed protocols", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: "read more", marks: ["l1"] }],
      markDefs: [
        { _key: "l1", _type: "link", href: "https://example.com/a?b=1" },
      ],
    };
    expect(blocksToHtmlParagraph(block)).toBe(
      '<p><a href="https://example.com/a?b=1">read more</a></p>',
    );
  });

  it("unwraps links with disallowed protocols", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: "bad link", marks: ["l1"] }],
      markDefs: [{ _key: "l1", _type: "link", href: "javascript:alert(1)" }],
    };
    expect(blocksToHtmlParagraph(block)).toBe("<p>bad link</p>");
  });

  it("allows mailto and fragment links", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [
        { _type: "span", text: "mail", marks: ["l1"] },
        { _type: "span", text: "jump", marks: ["l2"] },
      ],
      markDefs: [
        { _key: "l1", _type: "link", href: "mailto:hi@example.com" },
        { _key: "l2", _type: "link", href: "#section" },
      ],
    };
    expect(blocksToHtmlParagraph(block)).toBe(
      '<p><a href="mailto:hi@example.com">mail</a><a href="#section">jump</a></p>',
    );
  });

  it("escapes entities inside marked text", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: "a < b", marks: ["strong"] }],
    };
    expect(blocksToHtmlParagraph(block)).toBe(
      "<p><strong>a &lt; b</strong></p>",
    );
  });
});

describe("blockToInlineMarkdown", () => {
  it("renders markdown marks and links", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [
        { _type: "span", text: "bold", marks: ["strong"] },
        { _type: "span", text: " and " },
        { _type: "span", text: "em", marks: ["em"] },
        { _type: "span", text: " link", marks: ["l1"] },
      ],
      markDefs: [{ _key: "l1", _type: "link", href: "https://example.com" }],
    };
    expect(blockToInlineMarkdown(block)).toBe(
      "**bold** and _em_[ link](https://example.com)",
    );
  });

  it("escapes exclamation marks and unwraps bad links", () => {
    const block: PortableTextTextBlock = {
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: "Wow!", marks: ["l1"] }],
      markDefs: [{ _key: "l1", _type: "link", href: "ftp://example.com" }],
    };
    expect(blockToInlineMarkdown(block)).toBe(String.raw`Wow\!`);
  });
});

const bullet = (text: string, level = 1): PortableTextTextBlock => ({
  _type: "block",
  style: "normal",
  listItem: "bullet",
  level,
  children: [{ _type: "span", text }],
});

const numbered = (text: string, level = 1): PortableTextTextBlock => ({
  _type: "block",
  style: "normal",
  listItem: "number",
  level,
  children: [{ _type: "span", text }],
});

describe("listRunToHtml", () => {
  it("renders a flat bullet list", () => {
    expect(listRunToHtml([bullet("One"), bullet("Two")])).toBe(
      "<ul><li>One</li><li>Two</li></ul>",
    );
  });

  it("renders a flat numbered list", () => {
    expect(listRunToHtml([numbered("First"), numbered("Second")])).toBe(
      "<ol><li>First</li><li>Second</li></ol>",
    );
  });

  it("nests deeper levels inside the previous item", () => {
    expect(
      listRunToHtml([
        bullet("One"),
        bullet("Two"),
        bullet("Two point one", 2),
        bullet("Three"),
      ]),
    ).toBe(
      "<ul><li>One</li><li>Two<ul><li>Two point one</li></ul></li><li>Three</li></ul>",
    );
  });

  it("nests a numbered sub-list inside a bullet list", () => {
    expect(listRunToHtml([bullet("One"), numbered("Sub", 2)])).toBe(
      "<ul><li>One<ol><li>Sub</li></ol></li></ul>",
    );
  });
});

describe("listRunToMarkdown", () => {
  it("renders bullets with dash markers", () => {
    expect(listRunToMarkdown([bullet("One"), bullet("Two")])).toBe(
      "- One\n- Two",
    );
  });

  it("renders numbered items with incrementing ordinals", () => {
    expect(
      listRunToMarkdown([
        numbered("First"),
        numbered("Second"),
        numbered("Third"),
      ]),
    ).toBe("1. First\n2. Second\n3. Third");
  });

  it("indents nested levels and resets deeper counters", () => {
    expect(
      listRunToMarkdown([
        numbered("First"),
        numbered("Nested", 2),
        numbered("Second"),
        numbered("Nested again", 2),
      ]),
    ).toBe("1. First\n    1. Nested\n2. Second\n    1. Nested again");
  });
});
