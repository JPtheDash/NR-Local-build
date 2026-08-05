import { describe, expect, it } from "vitest";

import { mapAdContentPackage } from "./map-ad-content-package";

const validPackage = {
  _key: "pkg-1",
  _type: "adContentPackage" as const,
  internalLabel: "Test",
  variant: "billboard" as const,
};

describe("mapAdContentPackage", () => {
  it("returns null when variant is null", () => {
    expect(mapAdContentPackage({ ...validPackage, variant: null })).toBeNull();
  });

  it("maps variant through unchanged", () => {
    const result = mapAdContentPackage(validPackage);
    expect(result?.variant).toBe("billboard");
  });
});
