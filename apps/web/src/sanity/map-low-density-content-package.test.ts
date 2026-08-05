import { describe, expect, it } from "vitest";

import type { ImageProps } from "@/components/Image/Image";
import type {
  LowDensityArticleSource,
  LowDensityContentPackageData,
} from "./map-low-density-content-package";
import {
  lowDensityDynamicSlotCount,
  mapLowDensityContentPackage,
} from "./map-low-density-content-package";

// `featuredItems` is a union of arrays, one per variant; the filtered
// variants always project the article branch.
type FeaturedArticles = Extract<
  NonNullable<LowDensityContentPackageData["featuredItems"]>[number],
  { _type: "article" }
>[];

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

const heroImage: LowDensityArticleSource["heroImage"] = {
  alt: "Capitol dome",
  image: {
    _type: "image",
    asset: { _ref: "image-1", _type: "reference" },
    crop: null,
    dimensions: null,
    hotspot: null,
    lqip: null,
  },
};

const articleSource = (id: string): LowDensityArticleSource => ({
  _id: id,
  articleType: "article",
  byline: { authors: null },
  duration: null,
  featuredVideo: null,
  heroImage,
  mobileSummaryDek: null,
  podcastSeries: null,
  section: { slug: "politics-policy" },
  slug: `article-${id}`,
  summaryDek: null,
  title: `Article ${id}`,
  topics: null,
});

const featuredArticles = (ids: string[]): FeaturedArticles =>
  ids.map((id) => ({ ...articleSource(id), _type: "article" }));

const magazinePackage = (
  featuredIds: string[],
  overrides: Partial<LowDensityContentPackageData> = {},
): LowDensityContentPackageData => ({
  featuredItems: featuredArticles(featuredIds),
  packageVariant: "magazineCards",
  sectionLabel: "From the Magazine",
  taxonomyTagValues: null,
  visibleSectionRefs: ["section-1"],
  visibleTopicRefs: null,
  ...overrides,
});

const backfill = (...ids: string[]): LowDensityArticleSource[] =>
  ids.map((id) => articleSource(id));

const itemIds = (
  props: ReturnType<typeof mapLowDensityContentPackage>,
): string[] => (props?.items ?? []).map((item) => item.id);

describe("lowDensityDynamicSlotCount", () => {
  it("offers every slot when the editor selected nothing", () => {
    expect(lowDensityDynamicSlotCount(magazinePackage([]))).toBe(4);
  });

  it("offers only the slots the editor left open", () => {
    expect(lowDensityDynamicSlotCount(magazinePackage(["a", "b"]))).toBe(2);
  });

  it("offers no slots when the editor filled the package", () => {
    expect(
      lowDensityDynamicSlotCount(magazinePackage(["a", "b", "c", "d"])),
    ).toBe(0);
  });

  it("offers no slots when the editor selected more than the total", () => {
    expect(
      lowDensityDynamicSlotCount(
        magazinePackage(["a", "b", "c", "d", "e", "f"]),
      ),
    ).toBe(0);
  });

  it("offers no slots for the author variant, which hides filters", () => {
    expect(
      lowDensityDynamicSlotCount(
        magazinePackage([], { packageVariant: "authorCards" }),
      ),
    ).toBe(0);
  });

  it("offers no slots for the image and text variant, which hides filters", () => {
    expect(
      lowDensityDynamicSlotCount(
        magazinePackage([], { packageVariant: "imageTextCards" }),
      ),
    ).toBe(0);
  });
});

describe("mapLowDensityContentPackage backfill", () => {
  it("fills every slot when the editor selected nothing", () => {
    const props = mapLowDensityContentPackage(
      magazinePackage([]),
      buildImage,
      backfill("d1", "d2", "d3", "d4", "d5"),
    );

    expect(itemIds(props)).toEqual(["d1", "d2", "d3", "d4"]);
  });

  it("keeps the editor's selections first and tops up the remainder", () => {
    const props = mapLowDensityContentPackage(
      magazinePackage(["a", "b"]),
      buildImage,
      backfill("d1", "d2", "d3"),
    );

    expect(itemIds(props)).toEqual(["a", "b", "d1", "d2"]);
  });

  it("does not repeat a selection the filters also matched", () => {
    const props = mapLowDensityContentPackage(
      magazinePackage(["a"]),
      buildImage,
      backfill("a", "d1", "d2", "d3"),
    );

    expect(itemIds(props)).toEqual(["a", "d1", "d2", "d3"]);
  });

  it("skips a backfill article that cannot be rendered", () => {
    const props = mapLowDensityContentPackage(
      magazinePackage(["a", "b", "c"]),
      buildImage,
      [{ ...articleSource("d1"), heroImage: null }, articleSource("d2")],
    );

    expect(itemIds(props)).toEqual(["a", "b", "c", "d2"]);
  });

  it("leaves a fully selected package untouched", () => {
    const props = mapLowDensityContentPackage(
      magazinePackage(["a", "b", "c", "d"]),
      buildImage,
      backfill("d1"),
    );

    expect(itemIds(props)).toEqual(["a", "b", "c", "d"]);
  });

  it("never truncates a selection larger than the slot total", () => {
    const props = mapLowDensityContentPackage(
      magazinePackage(["a", "b", "c", "d", "e", "f"]),
      buildImage,
      backfill("d1"),
    );

    expect(itemIds(props)).toEqual(["a", "b", "c", "d", "e", "f"]);
  });

  it("renders selections unchanged when no backfill was fetched", () => {
    const props = mapLowDensityContentPackage(
      magazinePackage(["a"]),
      buildImage,
    );

    expect(itemIds(props)).toEqual(["a"]);
  });
});
