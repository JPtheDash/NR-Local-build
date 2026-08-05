import { describe, expect, it, vi } from "vitest";

vi.mock("@/sanity/image", () => ({
  sanityImageToProps: vi.fn(
    (
      heroImage: unknown,
      box: Readonly<{ width: number; height: number }>,
      sizes?: string,
    ) => {
      if (!heroImage) {
        return null;
      }

      return {
        alt: "Test image",
        src: "https://cdn.sanity.io/images/test/production/test.jpg",
        width: box.width,
        height: box.height,
        sizes: sizes ?? `${box.width}px`,
      };
    },
  ),
}));

import { mapHighDensityContentPackage } from "./map-high-density-content-package";
import type { HighDensityDynamicArticlesBySlot } from "./map-high-density-content-package";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type HighDensityData = Extract<
  ContentPackage,
  { _type: "highDensityContentPackage" }
>;

type Slot = NonNullable<HighDensityData["primarySlot"]>;
type ArticleList = readonly Record<string, unknown>[] | null;

const emptyDynamicArticlesBySlot: HighDensityDynamicArticlesBySlot = {
  primarySlot: [],
  secondarySlot: [],
  tertiarySlot: [],
  quaternarySlot: [],
};

const mockAuthor = {
  _id: "author-1",
  displayNameByline: "Test Author",
  slug: "test-author",
};

const mockHeroImage = {
  alt: "Test image",
  image: {
    asset: { _ref: "image-abc123-1200x630-jpg", _type: "reference" as const },
    hotspot: null,
    crop: null,
    _type: "image" as const,
    dimensions: {
      _type: "sanity.imageDimensions" as const,
      width: 1200,
      height: 630,
      aspectRatio: 1.9,
    },
    lqip: "data:image/png;base64,abc",
    media: undefined,
  },
};

const mockArticle = (id: string) => ({
  _id: id,
  title: `Article ${id}`,
  slug: `article-${id}`,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: mockHeroImage,
  byline: { authors: [mockAuthor] },
  topics: null,
});

const mockSmallSlot = (
  articles: ArticleList = [
    mockArticle("4"),
    mockArticle("5"),
    mockArticle("6"),
  ],
): Slot =>
  ({
    slotType: "smallCardList",
    standardCardList: null,
    smallCardList: articles,
    videoCard: null,
    dynamicVideo: null,
  }) as unknown as Slot;

const mockStandardSlot = (
  articles: ArticleList = [
    mockArticle("1"),
    mockArticle("2"),
    mockArticle("3"),
    mockArticle("4"),
  ],
): Slot =>
  ({
    slotType: "standardCardList",
    standardCardList: articles,
    smallCardList: null,
    videoCard: null,
    dynamicVideo: null,
  }) as unknown as Slot;

const mockVideoCard = {
  _id: "video-1",
  title: "Video Title",
  slug: "video-1",
  articleType: "video",
  section: null,
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: mockHeroImage,
  byline: { authors: [mockAuthor] },
  topics: null,
  featuredVideo: {
    url: "https://play.aniview.com/pub-1/content-1/video.mp4",
    fileUrl: null,
    orientation: "vertical",
  },
};

const unusableVideoCard = {
  _id: "broken",
  title: "Broken",
  slug: "broken",
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: null,
  byline: null,
  topics: null,
  featuredVideo: null,
};

const mockVideoSlot = (
  videoCard: unknown,
  dynamicVideo: unknown = null,
): Slot =>
  ({
    slotType: "videoCard",
    standardCardList: null,
    smallCardList: null,
    videoCard,
    dynamicVideo,
  }) as unknown as Slot;

const legacyArticles = (
  ...ids: string[]
): HighDensityData["legacyFeaturedArticles"] =>
  ids.map(mockArticle) as unknown as HighDensityData["legacyFeaturedArticles"];

const validPackage = (): HighDensityData =>
  ({
    _key: "pkg-1",
    _type: "highDensityContentPackage",
    internalLabel: null,
    sectionLabel: "Politics",
    legacyFeaturedArticles: null,
    tertiarySlot: mockStandardSlot([
      mockArticle("20"),
      mockArticle("21"),
      mockArticle("22"),
      mockArticle("23"),
    ]),
    primarySlot: mockSmallSlot(),
    secondarySlot: mockVideoSlot(mockVideoCard),
    quaternarySlot: mockSmallSlot([
      mockArticle("30"),
      mockArticle("31"),
      mockArticle("32"),
      mockArticle("33"),
    ]),
  }) satisfies HighDensityData;

describe("mapHighDensityContentPackage", () => {
  it("still maps columns when sectionLabel is missing", () => {
    const pkg = validPackage();
    pkg.sectionLabel = null;
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result).not.toBeNull();
    expect(result?.label).toBe("");
    expect(result?.columns).toHaveLength(4);
  });

  it("hides a column that cannot be mapped instead of dropping the package", () => {
    const pkg = validPackage();
    pkg.tertiarySlot = mockStandardSlot([]);
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns.map((column) => column.type)).toEqual([
      "cardList",
      "media",
      "cardList",
    ]);
  });

  it("returns null when no column can be mapped", () => {
    const pkg = validPackage();
    pkg.tertiarySlot = mockStandardSlot([]);
    pkg.primarySlot = mockSmallSlot([]);
    pkg.secondarySlot = mockVideoSlot(unusableVideoCard);
    pkg.quaternarySlot = mockSmallSlot([]);
    expect(
      mapHighDensityContentPackage(pkg, emptyDynamicArticlesBySlot),
    ).toBeNull();
  });

  it("maps columns in CMS order: first, second, third, fourth", () => {
    const result = mapHighDensityContentPackage(
      validPackage(),
      emptyDynamicArticlesBySlot,
    );
    expect(result).not.toBeNull();
    expect(result?.columns.map((column) => column.type)).toEqual([
      "featured",
      "cardList",
      "media",
      "cardList",
    ]);
    expect(result?.label).toBe("Politics");
  });

  it("maps third column video card fields", () => {
    const result = mapHighDensityContentPackage(
      validPackage(),
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[2]).toMatchObject({
      type: "media",
      video: {
        articleId: "video-1",
        videoTitle: "Video Title",
        videoSrc: "https://play.aniview.com/pub-1/content-1/video.mp4",
        orientation: "vertical",
      },
    });
  });

  it("maps a non-Aniview video article as a playable media column", () => {
    const pkg = validPackage();
    pkg.secondarySlot = mockVideoSlot({
      ...mockVideoCard,
      featuredVideo: {
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        fileUrl: null,
        orientation: "vertical",
      },
    });
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[2]).toMatchObject({
      type: "media",
      video: { videoSrc: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    });
  });

  it("maps first column featured from standard card list slot", () => {
    const result = mapHighDensityContentPackage(
      validPackage(),
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[0]).toMatchObject({
      type: "featured",
      column: {
        featured: { id: "20" },
        items: [{ id: "21" }, { id: "22" }, { id: "23" }],
      },
    });
  });

  it("deduplicates articles with the same _id within a column", () => {
    const pkg = validPackage();
    const dup = mockArticle("4");
    pkg.primarySlot = mockSmallSlot([dup, dup, mockArticle("5")]);
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[1]).toMatchObject({
      type: "cardList",
      items: [{ id: "4" }, { id: "5" }],
    });
  });

  it("maps card list items without hero images", () => {
    const pkg = validPackage();
    pkg.primarySlot = mockSmallSlot([
      { ...mockArticle("50"), heroImage: null },
    ]);
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[1]).toMatchObject({
      type: "cardList",
      items: [{ id: "50" }],
    });
    const items =
      result?.columns[1].type === "cardList" ? result.columns[1].items : [];
    expect(items[0]).not.toHaveProperty("image");
  });

  it("maps third column as featured when slot type is standard card list", () => {
    const pkg = validPackage();
    pkg.secondarySlot = mockStandardSlot([
      mockArticle("10"),
      mockArticle("11"),
      mockArticle("12"),
      mockArticle("13"),
    ]);
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[2]?.type).toBe("featured");
  });

  it("fills a short card-list slot from the legacy featured pool", () => {
    const pkg = validPackage();
    pkg.legacyFeaturedArticles = legacyArticles("2", "3", "4");
    pkg.tertiarySlot = mockStandardSlot([mockArticle("1")]);
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[0]).toMatchObject({
      type: "featured",
      column: {
        featured: { id: "1" },
        items: [{ id: "2" }, { id: "3" }, { id: "4" }],
      },
    });
  });

  it("fills a short card-list slot from dynamic articles", () => {
    const pkg = validPackage();
    pkg.tertiarySlot = mockStandardSlot([mockArticle("1")]);
    const result = mapHighDensityContentPackage(pkg, {
      ...emptyDynamicArticlesBySlot,
      tertiarySlot: [mockArticle("2"), mockArticle("3"), mockArticle("4")],
    } as unknown as HighDensityDynamicArticlesBySlot);
    expect(result?.columns[0]).toMatchObject({
      type: "featured",
      column: {
        featured: { id: "1" },
        items: [{ id: "2" }, { id: "3" }, { id: "4" }],
      },
    });
  });

  it("deduplicates dynamic articles already used by an earlier slot", () => {
    const pkg = validPackage();
    pkg.tertiarySlot = mockStandardSlot([
      mockArticle("1"),
      mockArticle("2"),
      mockArticle("3"),
      mockArticle("4"),
    ]);
    pkg.primarySlot = mockSmallSlot([]);
    const result = mapHighDensityContentPackage(pkg, {
      ...emptyDynamicArticlesBySlot,
      primarySlot: [
        mockArticle("3"),
        mockArticle("4"),
        mockArticle("5"),
        mockArticle("6"),
      ],
    } as unknown as HighDensityDynamicArticlesBySlot);
    expect(result?.columns[1]).toMatchObject({
      type: "cardList",
      items: [{ id: "5" }, { id: "6" }],
    });
  });

  it("shares the legacy pool cursor across card-list slots in fill order", () => {
    const pkg = validPackage();
    pkg.legacyFeaturedArticles = legacyArticles(
      "L1",
      "L2",
      "L3",
      "L4",
      "L5",
      "L6",
    );
    pkg.tertiarySlot = mockStandardSlot([]);
    pkg.primarySlot = mockSmallSlot([]);
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[0]).toMatchObject({
      type: "featured",
      column: {
        featured: { id: "L1" },
        items: [{ id: "L2" }, { id: "L3" }, { id: "L4" }],
      },
    });
    expect(result?.columns[1]).toMatchObject({
      type: "cardList",
      items: [{ id: "L5" }, { id: "L6" }],
    });
  });

  it("falls back to dynamic video when the manual video card is unusable", () => {
    const pkg = validPackage();
    pkg.secondarySlot = mockVideoSlot(unusableVideoCard, mockVideoCard);
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[2]).toMatchObject({
      type: "media",
      video: {
        articleId: "video-1",
        videoSrc: "https://play.aniview.com/pub-1/content-1/video.mp4",
      },
    });
  });

  it("sizes featured, thumbnail, and video images for their rendered slots", () => {
    const result = mapHighDensityContentPackage(
      validPackage(),
      emptyDynamicArticlesBySlot,
    );

    const featuredColumn = result?.columns[0];
    const featured =
      featuredColumn?.type === "featured"
        ? featuredColumn.column.featured
        : null;
    expect(featured?.image).toMatchObject({
      width: 640,
      height: 360,
      sizes: "(max-width: 1024px) 100vw, 640px",
    });

    const listColumn = result?.columns[1];
    const listItem =
      listColumn?.type === "cardList" ? listColumn.items[0] : null;
    expect(listItem?.image).toMatchObject({
      width: 80,
      height: 80,
      sizes: "80px",
    });

    const mediaColumn = result?.columns[2];
    const video = mediaColumn?.type === "media" ? mediaColumn.video : null;
    expect(video?.thumbnail).toMatchObject({
      width: 300,
      height: 533,
      sizes: "300px",
    });
  });

  it("falls back to featured column when both video cards are unusable", () => {
    const pkg = validPackage();
    pkg.secondarySlot = {
      ...mockVideoSlot(unusableVideoCard),
      standardCardList: mockStandardSlot().standardCardList,
    };
    const result = mapHighDensityContentPackage(
      pkg,
      emptyDynamicArticlesBySlot,
    );
    expect(result?.columns[2]?.type).toBe("featured");
  });
});
