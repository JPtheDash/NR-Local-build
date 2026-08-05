import { describe, expect, it } from "vitest";

import { slugify } from "./slugify";

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Border Security")).toBe("border-security");
  });

  it("strips punctuation and collapses separators", () => {
    expect(slugify("Foo, Bar & Baz!")).toBe("foo-bar-baz");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("  -Foo-  ")).toBe("foo");
  });

  it("truncates to maxLength", () => {
    expect(slugify("abcdefghij", 5)).toBe("abcde");
  });
});
