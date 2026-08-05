import { describe, expect, it } from "vitest";

import { buildMagazineIssuePath } from "./build-magazine-issue-path";

describe("buildMagazineIssuePath", () => {
  it("returns null when slug is missing", () => {
    expect(buildMagazineIssuePath(null)).toBeNull();
    expect(buildMagazineIssuePath("")).toBeNull();
    expect(buildMagazineIssuePath("   ")).toBeNull();
  });

  it("builds a magazine issue path", () => {
    expect(buildMagazineIssuePath("may-2026")).toBe("/magazine/may-2026");
  });
});
