import { describe, expect, it } from "vitest";

import { buildAuthorPath } from "./build-author-path";

describe("buildAuthorPath", () => {
  it("returns null when slug is missing", () => {
    expect(buildAuthorPath(null)).toBeNull();
    expect(buildAuthorPath("")).toBeNull();
    expect(buildAuthorPath("   ")).toBeNull();
  });

  it("builds an author path", () => {
    expect(buildAuthorPath("jane-smith")).toBe("/authors/jane-smith");
  });
});
