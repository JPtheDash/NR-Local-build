import { describe, expect, it } from "vitest";

import { getConstrainedImageDimensions } from "@/components/FeaturedHeroContentPackage/featured-hero-content-package-utils";

describe("getConstrainedImageDimensions", () => {
  it("returns original dimensions when image fits within bounds", () => {
    expect(getConstrainedImageDimensions(400, 300, 800, 600)).toEqual({
      width: 400,
      height: 300,
    });
  });

  it("scales down a landscape image that exceeds max width", () => {
    expect(getConstrainedImageDimensions(1600, 900, 800, 600)).toEqual({
      width: 800,
      height: 450,
    });
  });

  it("scales down a portrait image that exceeds max height", () => {
    expect(getConstrainedImageDimensions(600, 1200, 800, 600)).toEqual({
      width: 300,
      height: 600,
    });
  });

  it("scales down a square image constrained by both dimensions equally", () => {
    expect(getConstrainedImageDimensions(1240, 1240, 1240, 1240)).toEqual({
      width: 1240,
      height: 1240,
    });
  });

  it("scales by the tighter constraint when both exceed bounds", () => {
    expect(getConstrainedImageDimensions(2000, 1500, 800, 900)).toEqual({
      width: 800,
      height: 600,
    });
  });

  it("returns rounded integer dimensions", () => {
    const result = getConstrainedImageDimensions(1000, 333, 620, 620);
    expect(Number.isInteger(result.width)).toBe(true);
    expect(Number.isInteger(result.height)).toBe(true);
  });
});
