import type { RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT } from "@nr/sanity/types";
import { describe, expect, it, vi } from "vitest";

import { mapRecommendedHighDensityContentPackage } from "@/sanity/map-recommended-high-density-content-package";

vi.mock("@/sanity/image", () => ({
  sanityImageToProps: vi.fn().mockReturnValue({
    src: "/image.jpg",
    alt: "",
    width: 300,
    height: 533,
  }),
}));

type HydratedArticle = NonNullable<RECOMMENDED_ARTICLE_BY_ID_QUERY_RESULT>;

const article = (id: string): HydratedArticle => ({
  _id: id,
  title: `Article ${id}`,
  slug: id,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: null,
  byline: null,
  topics: null,
  featuredVideo: null,
  duration: null,
});

const videoHeroImage: HydratedArticle["heroImage"] = {
  alt: "Video thumbnail",
  image: {
    _type: "image",
    crop: null,
    dimensions: null,
    hotspot: null,
    lqip: null,
  },
};

describe("mapRecommendedHighDensityContentPackage", () => {
  it("builds the featured/list/video/list layout and attributes its cards", () => {
    const articles = Array.from({ length: 12 }, (_, index) =>
      article(`article-${index + 1}`),
    );
    const video = {
      ...article("video-1"),
      duration: "11:30",
      featuredVideo: {
        url: "https://play.aniview.com/pub-1/content-1/video.mp4",
        fileUrl: null,
        orientation: "vertical" as const,
      },
      heroImage: videoHeroImage,
    };

    const result = mapRecommendedHighDensityContentPackage({
      articleRecommId: "articles-rec",
      articles,
      label: "You May Also Like",
      video,
      videoRecommId: "video-rec",
    });

    expect(result?.columns.map(({ type }) => type)).toEqual([
      "featured",
      "cardList",
      "media",
      "cardList",
    ]);
    expect(result?.columns[0]).toMatchObject({
      type: "featured",
      column: {
        featured: {
          id: "article-1",
          link: { href: "/politics/article-1?recommId=articles-rec" },
        },
      },
    });
    expect(result?.columns[2]).toMatchObject({
      type: "media",
      video: {
        articleId: "video-1",
        videoSrc: "https://play.aniview.com/pub-1/content-1/video.mp4",
      },
    });
  });

  it("leaves links and the video card unattributed when recommIds are null", () => {
    const articles = Array.from({ length: 12 }, (_, index) =>
      article(`article-${index + 1}`),
    );
    const video = {
      ...article("video-1"),
      duration: "11:30",
      featuredVideo: {
        url: "https://play.aniview.com/pub-1/content-1/video.mp4",
        fileUrl: null,
        orientation: "vertical" as const,
      },
      heroImage: videoHeroImage,
    };

    const result = mapRecommendedHighDensityContentPackage({
      articleRecommId: null,
      articles,
      label: "Trending",
      video,
      videoRecommId: null,
    });

    expect(result?.columns[0]).toMatchObject({
      type: "featured",
      column: {
        featured: {
          id: "article-1",
          link: { href: "/politics/article-1" },
        },
      },
    });
    expect(result?.columns[2].type).toBe("media");
    expect(JSON.stringify(result)).not.toContain("recommId");
  });

  it("returns null when no video recommendation resolves", () => {
    expect(
      mapRecommendedHighDensityContentPackage({
        articleRecommId: "articles-rec",
        articles: [],
        label: "You May Also Like",
        video: null,
        videoRecommId: "video-rec",
      }),
    ).toBeNull();
  });
});
