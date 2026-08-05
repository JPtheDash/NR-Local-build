import { describe, expect, it } from "vitest";

import { hasPortableTextContent } from "./has-portable-text-content";

const span = (text: string, key = "span") => ({
  _type: "span" as const,
  _key: key,
  text,
  marks: [],
});

const block = (
  children: ReturnType<typeof span>[],
  key = "block",
  listItem?: "bullet",
) => ({
  _type: "block" as const,
  _key: key,
  style: "normal" as const,
  children,
  markDefs: [],
  ...(listItem ? { listItem, level: 1 } : {}),
});

describe("hasPortableTextContent", () => {
  it("returns false for null, undefined, and empty arrays", () => {
    expect(hasPortableTextContent(null)).toBe(false);
    expect(hasPortableTextContent(undefined)).toBe(false);
    expect(hasPortableTextContent([])).toBe(false);
  });

  it("returns false for whitespace-only text", () => {
    expect(hasPortableTextContent([block([span("   ")])])).toBe(false);
  });

  it("returns false for zero-width placeholder text", () => {
    expect(hasPortableTextContent([block([span("\u{200B}")])])).toBe(false);
  });

  it("returns false for empty bullet list items", () => {
    expect(
      hasPortableTextContent([
        block([span("")], "li-1", "bullet"),
        block([span("")], "li-2", "bullet"),
      ]),
    ).toBe(false);
  });

  it("returns false for bullet list items with only whitespace or placeholders", () => {
    expect(
      hasPortableTextContent([
        block([span(" ")], "li-1", "bullet"),
        block([span("\u{200B}")], "li-2", "bullet"),
      ]),
    ).toBe(false);
  });

  it("returns true when any block contains visible text", () => {
    expect(
      hasPortableTextContent([block([span("Here's why this matters.")])]),
    ).toBe(true);
  });
});
