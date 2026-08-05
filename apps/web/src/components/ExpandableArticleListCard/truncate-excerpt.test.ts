import { describe, expect, it } from "vitest";

import { truncateExcerpt } from "@/components/ExpandableArticleListCard/truncate-excerpt";

describe("truncateExcerpt", () => {
  it("returns short text unchanged", () => {
    expect(truncateExcerpt("A short excerpt.")).toBe("A short excerpt.");
  });

  it("trims surrounding whitespace", () => {
    expect(truncateExcerpt("  padded  ")).toBe("padded");
  });

  it("cuts long text at a word boundary and appends an ellipsis", () => {
    const result = truncateExcerpt("alpha bravo charlie delta", 12);
    expect(result).toBe("alpha bravo…");
  });

  it("hard-cuts a single unbroken word longer than the budget", () => {
    const result = truncateExcerpt("a".repeat(40), 10);
    expect(result).toBe(`${"a".repeat(10)}…`);
  });
});
