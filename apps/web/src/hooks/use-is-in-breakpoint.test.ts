import { describe, expect, it } from "vitest";

import {
  buildMediaQueryFromCriterion,
  getServerSnapshotForCriterion,
} from "@/hooks/use-is-in-breakpoint";

const RANGES = {
  sm: { min: 0, max: 768 },
  md: { min: 768, max: 1024 },
  lg: { min: 1024, max: 1440 },
  xl: { min: 1440, max: Infinity },
};

describe("buildMediaQueryFromCriterion", () => {
  it("returns 'all' when neither min nor max is provided", () => {
    expect(buildMediaQueryFromCriterion({}, RANGES)).toBe("all");
  });

  it("returns a min-width query using the range's min for sm", () => {
    expect(buildMediaQueryFromCriterion({ min: "sm" }, RANGES)).toBe(
      "(min-width: 0px)",
    );
  });

  it("returns a min-width query using the range's min for md", () => {
    expect(buildMediaQueryFromCriterion({ min: "md" }, RANGES)).toBe(
      "(min-width: 768px)",
    );
  });

  it("returns a max-width query subtracting one from the upper bound", () => {
    expect(buildMediaQueryFromCriterion({ max: "sm" }, RANGES)).toBe(
      "(max-width: 767px)",
    );
  });

  it("omits the max-width clause when the upper bound is Infinity", () => {
    expect(buildMediaQueryFromCriterion({ max: "xl" }, RANGES)).toBe("all");
  });

  it("joins min-width and max-width with 'and' when both are provided", () => {
    expect(buildMediaQueryFromCriterion({ min: "md", max: "lg" }, RANGES)).toBe(
      "(min-width: 768px) and (max-width: 1439px)",
    );
  });
});

describe("getServerSnapshotForCriterion", () => {
  it("returns false when min is set", () => {
    expect(getServerSnapshotForCriterion({ min: "md" })).toBe(false);
  });

  it("returns true when only max is set", () => {
    expect(getServerSnapshotForCriterion({ max: "lg" })).toBe(true);
  });

  it("returns true when neither min nor max is set", () => {
    expect(getServerSnapshotForCriterion({})).toBe(true);
  });
});
