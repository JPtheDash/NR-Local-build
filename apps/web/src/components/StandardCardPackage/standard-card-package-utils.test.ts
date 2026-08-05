import { describe, expect, it } from "vitest";

import {
  getConstrainedImageDimensions,
  normalizeStandardCardPackageSecondaryArticles,
} from "@/components/StandardCardPackage/standard-card-package-utils";
import { createStandardCardPackageSecondaryArticles } from "@/components/StandardCardPackage/StandardCardPackage.mocks";

describe("standard-card-package-utils", () => {
  it("limits secondary articles to four", () => {
    const secondaryArticles = createStandardCardPackageSecondaryArticles(
      "overflow",
      6,
    );

    expect(
      normalizeStandardCardPackageSecondaryArticles(secondaryArticles),
    ).toHaveLength(4);
  });

  it("returns source dimensions unchanged when they fit within the max", () => {
    expect(getConstrainedImageDimensions(400, 300, 800, 600)).toEqual({
      width: 400,
      height: 300,
    });
  });

  it("scales down proportionally when source exceeds max width", () => {
    expect(getConstrainedImageDimensions(1600, 900, 800, 600)).toEqual({
      width: 800,
      height: 450,
    });
  });

  it("scales down proportionally when source exceeds max height", () => {
    expect(getConstrainedImageDimensions(400, 1200, 800, 600)).toEqual({
      width: 200,
      height: 600,
    });
  });

  it("scales by the tighter constraint when both dimensions exceed the max", () => {
    expect(getConstrainedImageDimensions(1600, 1200, 800, 600)).toEqual({
      width: 800,
      height: 600,
    });
  });
});
