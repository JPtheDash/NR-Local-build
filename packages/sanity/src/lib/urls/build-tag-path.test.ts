import { describe, expect, it } from "vitest";

import { buildTagPath } from "./build-tag-path";

describe("buildTagPath", () => {
  it("returns null when the tag value is missing", () => {
    expect(buildTagPath(null)).toBeNull();
    expect(buildTagPath("")).toBeNull();
    expect(buildTagPath("   ")).toBeNull();
  });

  it("slugifies the tag value", () => {
    expect(buildTagPath("Border Security")).toBe("/tags/border-security");
  });
});
