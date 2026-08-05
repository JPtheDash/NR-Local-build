import { describe, expect, it } from "vitest";

import { isSlideInSelectedSnap } from "@/components/ui/carousel/carousel-selected-snap";

describe("isSlideInSelectedSnap", () => {
  it("matches only the slide at the selected snap in the middle of the list", () => {
    expect(
      isSlideInSelectedSnap({ selectedIndex: 2, slideIndex: 2, snapCount: 5 }),
    ).toBe(true);
    expect(
      isSlideInSelectedSnap({ selectedIndex: 2, slideIndex: 3, snapCount: 5 }),
    ).toBe(false);
  });

  it("owns all trailing slides at the last snap when snaps are trimmed", () => {
    expect(
      isSlideInSelectedSnap({ selectedIndex: 4, slideIndex: 4, snapCount: 5 }),
    ).toBe(true);
    expect(
      isSlideInSelectedSnap({ selectedIndex: 4, slideIndex: 7, snapCount: 5 }),
    ).toBe(true);
    expect(
      isSlideInSelectedSnap({ selectedIndex: 4, slideIndex: 3, snapCount: 5 }),
    ).toBe(false);
  });

  it("matches nothing before embla reports snaps", () => {
    expect(
      isSlideInSelectedSnap({ selectedIndex: 0, slideIndex: 0, snapCount: 0 }),
    ).toBe(false);
  });
});
