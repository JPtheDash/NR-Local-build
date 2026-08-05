import { describe, expect, it } from "vitest";

import {
  arrayFieldLength,
  filtersRequiredWhenFeaturedEmptyMessage,
  hasSelectedFilters,
  validateContentPackageFilters,
} from "./content-package-filters";

describe("arrayFieldLength", () => {
  it("returns the length of an array field on the parent", () => {
    expect(
      arrayFieldLength(
        { featuredArticles: [{ _ref: "article-1" }] },
        "featuredArticles",
      ),
    ).toBe(1);
  });

  it("returns zero when the field is missing or not an array", () => {
    expect(arrayFieldLength({}, "featuredArticles")).toBe(0);
    expect(arrayFieldLength(null, "featuredArticles")).toBe(0);
  });
});

describe("validateContentPackageFilters", () => {
  it("does not require filters when validation is skipped", () => {
    expect(
      validateContentPackageFilters(
        null,
        {},
        {
          getFeaturedItemCount: () => 0,
          skipWhen: () => true,
        },
      ),
    ).toBe(true);
  });

  it("does not require filters when featured items are selected", () => {
    expect(
      validateContentPackageFilters(
        null,
        { featuredArticles: [{ _ref: "a" }] },
        {
          getFeaturedItemCount: (parent) =>
            arrayFieldLength(parent, "featuredArticles"),
        },
      ),
    ).toBe(true);
  });

  it("requires at least one filter when featured items are empty", () => {
    expect(
      validateContentPackageFilters(
        null,
        { featuredArticles: [] },
        {
          getFeaturedItemCount: (parent) =>
            arrayFieldLength(parent, "featuredArticles"),
        },
      ),
    ).toBe(filtersRequiredWhenFeaturedEmptyMessage);
  });

  it("accepts any selected filter type for auto-population", () => {
    expect(
      validateContentPackageFilters(
        { topics: [{ _ref: "topic-1" }] },
        { featuredArticles: [] },
        {
          getFeaturedItemCount: (parent) =>
            arrayFieldLength(parent, "featuredArticles"),
        },
      ),
    ).toBe(true);
  });
});

describe("hasSelectedFilters", () => {
  it("returns false when no filters are selected", () => {
    expect(hasSelectedFilters(null)).toBe(false);
    expect(hasSelectedFilters({})).toBe(false);
  });

  it("returns true when a section filter is selected", () => {
    expect(hasSelectedFilters({ sections: [{ _ref: "section-1" }] })).toBe(
      true,
    );
  });

  it("returns true when taxonomy tags are selected", () => {
    expect(hasSelectedFilters({ taxonomyTags: [{ value: "politics" }] })).toBe(
      true,
    );
  });
});
