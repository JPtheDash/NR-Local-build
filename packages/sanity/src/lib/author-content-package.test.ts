import { describe, expect, it } from "vitest";

import {
  featuredAuthorFilter,
  featuredAuthorRefs,
  validateFeaturedAuthor,
} from "./author-content-package";

const parent = {
  featuredAuthors: [{ _ref: "author-1" }, { _ref: "author-2" }],
};

describe("featuredAuthorRefs", () => {
  it("collects the referenced author ids", () => {
    expect(featuredAuthorRefs(parent)).toEqual(["author-1", "author-2"]);
  });

  it("returns an empty list when no authors are selected", () => {
    expect(featuredAuthorRefs({})).toEqual([]);
    expect(featuredAuthorRefs(null)).toEqual([]);
  });
});

describe("validateFeaturedAuthor", () => {
  it("allows an empty featured author", () => {
    expect(validateFeaturedAuthor(undefined, parent)).toBe(true);
  });

  it("allows a featured author from the selected list", () => {
    expect(validateFeaturedAuthor({ _ref: "author-2" }, parent)).toBe(true);
  });

  it("rejects a featured author outside the selected list", () => {
    expect(validateFeaturedAuthor({ _ref: "author-9" }, parent)).toBe(
      "Featured author must be one of the selected authors",
    );
  });
});

describe("featuredAuthorFilter", () => {
  it("limits the reference search to the selected authors", () => {
    expect(featuredAuthorFilter({ parent })).toEqual({
      filter: "_id in $ids",
      params: { ids: ["author-1", "author-2"] },
    });
  });
});
