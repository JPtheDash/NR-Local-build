import { describe, expect, it } from "vitest";

import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { ImageProps } from "@/components/Image/Image";
import { mapLowDensityImageTextContentPackage } from "./map-low-density-image-text-content-package";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type LowDensityData = Extract<
  ContentPackage,
  { _type: "lowDensityContentPackage" }
>;

type ImageTextItem = NonNullable<LowDensityData["imageTextItems"]>[number];

const buildImage = (
  heroImage: Readonly<{ image?: unknown }> | null | undefined,
  box: Readonly<{ width: number; height: number }>,
  sizes?: string,
): ImageProps | undefined =>
  heroImage?.image
    ? {
        alt: "",
        height: box.height,
        sizes: sizes ?? `${box.width}px`,
        src: "https://cdn.sanity.io/images/test/production/icon.png",
        width: box.width,
      }
    : undefined;

const imageValue: ImageTextItem["image"] = {
  _type: "image",
  asset: { _ref: "image-1", _type: "reference" },
  crop: null,
  dimensions: null,
  hotspot: null,
  lqip: null,
};

const item = (key: string, text: string | null): ImageTextItem => ({
  _key: key,
  image: imageValue,
  text,
});

const contentPackage = (
  overrides: Partial<LowDensityData> = {},
): LowDensityData => ({
  _key: "package-1",
  _type: "lowDensityContentPackage",
  featuredItems: null,
  imageTextItems: [
    item("item-1", "Sharp, principled commentary"),
    item("item-2", "Rigorously reported"),
  ],
  internalLabel: "What you get",
  packageVariant: "imageTextCards",
  sectionLabel: "what you get",
  taxonomyTagValues: null,
  visibleSectionRefs: null,
  visibleTopicRefs: null,
  ...overrides,
});

describe("mapLowDensityImageTextContentPackage", () => {
  it("maps the label and every item", () => {
    const result = mapLowDensityImageTextContentPackage(
      contentPackage(),
      buildImage,
    );

    expect(result?.label).toBe("what you get");
    expect(result?.items).toHaveLength(2);
    expect(result?.items[0]).toMatchObject({
      id: "item-1",
      text: "Sharp, principled commentary",
    });
  });

  it("requests a 2x image box rendered at 80px", () => {
    const result = mapLowDensityImageTextContentPackage(
      contentPackage(),
      buildImage,
    );

    expect(result?.items[0].image).toMatchObject({
      height: 160,
      sizes: "80px",
      width: 160,
    });
  });

  it("returns null for the other low density variants", () => {
    expect(
      mapLowDensityImageTextContentPackage(
        contentPackage({ packageVariant: "magazineCards" }),
        buildImage,
      ),
    ).toBeNull();
  });

  it("returns null when the section label is missing", () => {
    expect(
      mapLowDensityImageTextContentPackage(
        contentPackage({ sectionLabel: null }),
        buildImage,
      ),
    ).toBeNull();
  });

  it("returns null when there are no items", () => {
    expect(
      mapLowDensityImageTextContentPackage(
        contentPackage({ imageTextItems: [] }),
        buildImage,
      ),
    ).toBeNull();
  });

  it("drops items without text or a resolvable image", () => {
    const result = mapLowDensityImageTextContentPackage(
      contentPackage({
        imageTextItems: [
          item("item-1", null),
          { _key: "item-2", image: null, text: "No image" },
          item("item-3", "Keeps this one"),
        ],
      }),
      buildImage,
    );

    expect(result?.items).toHaveLength(1);
    expect(result?.items[0].id).toBe("item-3");
  });
});
