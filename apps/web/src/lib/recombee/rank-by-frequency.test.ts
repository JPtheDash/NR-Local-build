import { describe, expect, it } from "vitest";

import { rankByFrequency } from "@/lib/recombee/rank-by-frequency";

describe("rankByFrequency", () => {
  it("ranks values by how often they occur", () => {
    expect(
      rankByFrequency(
        ["politics", "economy", "politics", "courts", "politics", "economy"],
        new Set(),
        3,
      ),
    ).toEqual(["politics", "economy", "courts"]);
  });

  it("excludes values the user already follows", () => {
    expect(
      rankByFrequency(
        ["politics", "economy", "politics", "courts"],
        new Set(["politics"]),
        3,
      ),
    ).toEqual(["economy", "courts"]);
  });

  it("caps the result at the limit", () => {
    expect(rankByFrequency(["a", "a", "b", "b", "c"], new Set(), 2)).toEqual([
      "a",
      "b",
    ]);
  });

  it("returns an empty list when everything is excluded", () => {
    expect(rankByFrequency(["a", "b"], new Set(["a", "b"]), 3)).toEqual([]);
  });
});
