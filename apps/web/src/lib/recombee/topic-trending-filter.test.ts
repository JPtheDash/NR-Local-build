import { describe, expect, it } from "vitest";

import { buildTopicTrendingFilter } from "./topic-trending-filter";

describe("buildTopicTrendingFilter", () => {
  it("tests membership of the topic id in the item's topics set", () => {
    expect(buildTopicTrendingFilter("topic-123")).toBe(
      `"topic-123" in 'topics'`,
    );
  });

  it("escapes a double quote so the id cannot terminate the ReQL string", () => {
    expect(buildTopicTrendingFilter('a" or true or "')).toBe(
      String.raw`"a\" or true or \"" in 'topics'`,
    );
  });

  it("escapes a backslash so it cannot escape the closing quote", () => {
    expect(buildTopicTrendingFilter("a\\")).toBe(String.raw`"a\\" in 'topics'`);
  });
});
