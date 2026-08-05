import { describe, expect, it } from "vitest";

import {
  buildLowDensityCarouselSlides,
  resolveLowDensityLogicalSlideIndex,
} from "@/components/LowDensityContentPackage/low-density-carousel-slides";
import { createMediaItems } from "@/components/LowDensityContentPackage/LowDensityContentPackage.mocks";

describe("buildLowDensityCarouselSlides", () => {
  it("returns the original slides when six or more items are present", () => {
    const items = createMediaItems(6, "media");

    expect(buildLowDensityCarouselSlides(items)).toEqual(
      items.map((item, logicalIndex) => ({
        item,
        key: item.id,
        logicalIndex,
      })),
    );
  });

  it("duplicates the full slide set when five items are present", () => {
    const items = createMediaItems(5, "carousel-five");
    const slides = buildLowDensityCarouselSlides(items);

    expect(slides).toHaveLength(10);
    expect(slides.slice(0, 5).map((slide) => slide.logicalIndex)).toEqual([
      0, 1, 2, 3, 4,
    ]);
    expect(slides.slice(5).map((slide) => slide.logicalIndex)).toEqual([
      0, 1, 2, 3, 4,
    ]);
    expect(slides.slice(5).map((slide) => slide.item)).toEqual(items);
    expect(slides[5]?.key).not.toBe(items[0]?.id);
  });
});

describe("resolveLowDensityLogicalSlideIndex", () => {
  it("maps duplicated slide indices back to the original item count", () => {
    const resolve = resolveLowDensityLogicalSlideIndex(5);

    expect(resolve(0)).toBe(0);
    expect(resolve(4)).toBe(4);
    expect(resolve(5)).toBe(0);
    expect(resolve(9)).toBe(4);
  });
});
