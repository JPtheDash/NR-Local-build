import { describe, expect, it } from "vitest";

import { toGroqMatchTerm } from "@/lib/content-list/list-paging";

describe("toGroqMatchTerm", () => {
  it("returns an empty string for an empty query", () => {
    expect(toGroqMatchTerm("")).toBe("");
  });

  it("returns an empty string for whitespace", () => {
    expect(toGroqMatchTerm("   ")).toBe("");
  });

  it("appends a prefix wildcard to the query", () => {
    expect(toGroqMatchTerm("iran war")).toBe("iran war*");
  });

  it("strips user-supplied wildcards and quotes", () => {
    expect(toGroqMatchTerm('ir*n "war"')).toBe("ir n  war*");
  });
});
