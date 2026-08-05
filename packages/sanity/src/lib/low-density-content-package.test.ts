import { describe, expect, it } from "vitest";

import {
  filtersRequiredWhenFeaturedEmptyMessage,
  validateContentPackageFilters,
} from "./content-package-filters";
import {
  featuredItemCount,
  isAuthorCardsVariant,
  isImageTextCardsVariant,
  skipLowDensityFilters,
  validateAuthorFeaturedItems,
  validateImageTextItems,
} from "./low-density-content-package";

describe("validateAuthorFeaturedItems", () => {
  it("requires at least 4 authors", () => {
    expect(validateAuthorFeaturedItems([{ _ref: "a" }])).toBe(
      "Select at least 4 authors",
    );
  });

  it("allows 4 to 8 authors", () => {
    const authors = Array.from({ length: 4 }, (_, index) => ({
      _ref: `author-${index}`,
    }));

    expect(validateAuthorFeaturedItems(authors)).toBe(true);
  });

  it("rejects more than 8 authors", () => {
    const authors = Array.from({ length: 9 }, (_, index) => ({
      _ref: `author-${index}`,
    }));

    expect(validateAuthorFeaturedItems(authors)).toBe(
      "Select at most 8 authors",
    );
  });
});

describe("validateImageTextItems", () => {
  it("requires at least 1 item", () => {
    expect(validateImageTextItems([])).toBe("Add at least 1 item");
  });

  it("allows 1 to 3 items", () => {
    expect(validateImageTextItems([{ _key: "a" }])).toBe(true);
    expect(
      validateImageTextItems([{ _key: "a" }, { _key: "b" }, { _key: "c" }]),
    ).toBe(true);
  });

  it("rejects a fourth item", () => {
    expect(
      validateImageTextItems([
        { _key: "a" },
        { _key: "b" },
        { _key: "c" },
        { _key: "d" },
      ]),
    ).toBe("Add at most 3 items");
  });
});

describe("isImageTextCardsVariant", () => {
  it("matches only the image and text variant", () => {
    expect(isImageTextCardsVariant({ packageVariant: "imageTextCards" })).toBe(
      true,
    );
    expect(isImageTextCardsVariant({ packageVariant: "magazineCards" })).toBe(
      false,
    );
  });
});

describe("featuredItemCount", () => {
  it("counts image and text items for the image and text variant", () => {
    expect(
      featuredItemCount({
        packageVariant: "imageTextCards",
        imageTextItems: [{ _key: "a" }, { _key: "b" }],
      }),
    ).toBe(2);
  });

  it("counts featured articles for magazine cards", () => {
    expect(
      featuredItemCount({
        packageVariant: "magazineCards",
        featuredArticles: [{ _ref: "article-1" }],
      }),
    ).toBe(1);
  });

  it("counts featured authors for author cards", () => {
    expect(
      featuredItemCount({
        packageVariant: "authorCards",
        featuredAuthors: [{ _ref: "author-1" }, { _ref: "author-2" }],
      }),
    ).toBe(2);
  });

  it("falls back to legacy featuredItems when variant fields are empty", () => {
    expect(
      featuredItemCount({
        packageVariant: "magazineCards",
        featuredItems: [{ _ref: "article-1" }],
      }),
    ).toBe(1);
  });
});

describe("validateContentPackageFilters for low density", () => {
  it("does not require filters for the author cards variant", () => {
    expect(
      validateContentPackageFilters(
        null,
        { packageVariant: "authorCards" },
        {
          getFeaturedItemCount: featuredItemCount,
          skipWhen: isAuthorCardsVariant,
        },
      ),
    ).toBe(true);
  });

  it("does not require filters for the image and text variant", () => {
    expect(
      validateContentPackageFilters(
        null,
        { packageVariant: "imageTextCards", imageTextItems: [] },
        {
          getFeaturedItemCount: featuredItemCount,
          skipWhen: skipLowDensityFilters,
        },
      ),
    ).toBe(true);
  });

  it("does not require filters when featured items are selected", () => {
    expect(
      validateContentPackageFilters(
        null,
        {
          packageVariant: "magazineCards",
          featuredArticles: [{ _ref: "article-1" }],
        },
        {
          getFeaturedItemCount: featuredItemCount,
          skipWhen: isAuthorCardsVariant,
        },
      ),
    ).toBe(true);
  });

  it("requires at least one filter when featured items are empty", () => {
    expect(
      validateContentPackageFilters(
        null,
        {
          packageVariant: "mediaCard",
          featuredMediaItems: [],
        },
        {
          getFeaturedItemCount: featuredItemCount,
          skipWhen: isAuthorCardsVariant,
        },
      ),
    ).toBe(filtersRequiredWhenFeaturedEmptyMessage);
  });

  it("accepts any selected filter type for auto-population", () => {
    expect(
      validateContentPackageFilters(
        { topics: [{ _ref: "topic-1" }] },
        {
          packageVariant: "magazineCards",
          featuredArticles: [],
        },
        {
          getFeaturedItemCount: featuredItemCount,
          skipWhen: isAuthorCardsVariant,
        },
      ),
    ).toBe(true);
  });
});
