import { describe, expect, it } from "vitest";

import { buildSectionPath } from "./build-section-path";

describe("buildSectionPath", () => {
  it("returns null when slug is missing", () => {
    expect(buildSectionPath(null)).toBeNull();
    expect(buildSectionPath("")).toBeNull();
    expect(buildSectionPath("   ")).toBeNull();
  });

  it("builds a root-level section path", () => {
    expect(buildSectionPath("politics-government")).toBe(
      "/politics-government",
    );
  });
});
