import { describe, expect, it } from "vitest";

import type { ImageProps } from "@/components/Image/Image";
import type { sanityImageToProps } from "@/sanity/image";
import { mapVideoArticleCard } from "@/sanity/map-video-article-card";
import type { VideoArticleCardSource } from "@/sanity/map-video-article-card";

const stubImage: ImageProps = {
  alt: "Thumbnail",
  height: 533,
  sizes: "300px",
  src: "https://cdn.sanity.io/images/test/production/thumb.jpg",
  width: 300,
};

const buildImage: typeof sanityImageToProps = (heroImage) =>
  heroImage ? stubImage : undefined;

const heroImage = {
  alt: "Thumbnail",
  image: { asset: { _ref: "image-abc-1200x630-jpg", _type: "reference" } },
} as unknown as VideoArticleCardSource["heroImage"];

const videoArticle = (
  url: string,
  overrides: Partial<VideoArticleCardSource> = {},
): VideoArticleCardSource => ({
  _id: "article-1",
  title: "A Vertical Video",
  duration: "11:30",
  heroImage,
  featuredVideo: { url, fileUrl: null, orientation: "vertical" },
  ...overrides,
});

describe("mapVideoArticleCard", () => {
  it("maps an Aniview vertical video article to playable props", () => {
    const result = mapVideoArticleCard(
      videoArticle("https://play.aniview.com/pub-1/content-1/video.mp4"),
      buildImage,
    );
    expect(result).toEqual({
      articleId: "article-1",
      videoSrc: "https://play.aniview.com/pub-1/content-1/video.mp4",
      orientation: "vertical",
      thumbnail: stubImage,
      durationLabel: "11:30",
      videoTitle: "A Vertical Video",
    });
  });

  it("maps a YouTube vertical video article to playable props", () => {
    const result = mapVideoArticleCard(
      videoArticle("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
      buildImage,
    );
    expect(result?.videoSrc).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    expect(result?.orientation).toBe("vertical");
  });

  it("maps a Vimeo vertical video article to playable props", () => {
    const result = mapVideoArticleCard(
      videoArticle("https://vimeo.com/123456789"),
      buildImage,
    );
    expect(result?.videoSrc).toBe("https://vimeo.com/123456789");
  });

  it("falls back to the Sanity file url when no platform url is set", () => {
    const result = mapVideoArticleCard(
      videoArticle("", {
        featuredVideo: {
          url: null,
          fileUrl: "https://cdn.sanity.io/files/test/production/clip.mp4",
          orientation: "vertical",
        },
      }),
      buildImage,
    );
    expect(result?.videoSrc).toBe(
      "https://cdn.sanity.io/files/test/production/clip.mp4",
    );
  });

  it("preserves a horizontal orientation", () => {
    const result = mapVideoArticleCard(
      videoArticle("https://vimeo.com/1", {
        featuredVideo: {
          url: "https://vimeo.com/1",
          fileUrl: null,
          orientation: "horizontal",
        },
      }),
      buildImage,
    );
    expect(result?.orientation).toBe("horizontal");
  });

  it("defaults orientation to vertical when unset", () => {
    const result = mapVideoArticleCard(
      videoArticle("https://vimeo.com/1", {
        featuredVideo: {
          url: "https://vimeo.com/1",
          fileUrl: null,
          orientation: null,
        },
      }),
      buildImage,
    );
    expect(result?.orientation).toBe("vertical");
  });

  it("returns null when there is no video source", () => {
    const result = mapVideoArticleCard(
      videoArticle("", {
        featuredVideo: { url: null, fileUrl: null, orientation: "vertical" },
      }),
      buildImage,
    );
    expect(result).toBeNull();
  });

  it("returns null when the thumbnail cannot be built", () => {
    const result = mapVideoArticleCard(
      videoArticle("https://vimeo.com/1", { heroImage: null }),
      buildImage,
    );
    expect(result).toBeNull();
  });

  it("returns null for a missing article", () => {
    expect(mapVideoArticleCard(null, buildImage)).toBeNull();
  });
});
