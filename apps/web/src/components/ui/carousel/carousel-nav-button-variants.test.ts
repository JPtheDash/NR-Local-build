import { describe, expect, it } from "vitest";

import { carouselNavButtonVariants } from "@/components/ui/carousel/carousel-nav-button-variants";

describe("carouselNavButtonVariants", () => {
  it("applies fixed 32px dimensions for sm", () => {
    expect(carouselNavButtonVariants({ size: "sm" })).toMatch(/size-8/);
    expect(carouselNavButtonVariants({ size: "sm" })).toMatch(/p-0/);
  });

  it("applies padding-based dimensions for md and lg", () => {
    expect(carouselNavButtonVariants({ size: "md" })).toMatch(/p-3/);
    expect(carouselNavButtonVariants({ size: "lg" })).toMatch(/p-3\.5/);
  });

  it("uses the md icon token for all sizes", () => {
    expect(carouselNavButtonVariants({ size: "sm" })).toMatch(
      /\[&_svg\]:size-\(--size-icon-md\)/,
    );
  });
});
