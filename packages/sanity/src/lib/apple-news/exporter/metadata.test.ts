import { describe, expect, it } from "vitest";

import type { AppleNewsArticleInput } from "./input-types";
import { APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS } from "./input-types";
import { buildArticleMetadata } from "./metadata";
import { createAnfRegistry, getBundleEntries } from "./registry";

const article: AppleNewsArticleInput = {
  identifier: "post-abc123",
  title: "Hello World",
  canonicalUrl: "https://example.com/articles/hello",
  excerpt: "A summary",
  authors: ["Jane Smith"],
  publishedAt: "2026-03-05T14:30:00.000Z",
  createdAt: "2026-03-01T10:00:00.000Z",
  modifiedAt: "2026-03-06T09:00:00.000Z",
  cover: { url: "https://cdn.example.com/hero.jpg", provider: "image" },
  body: [],
};

describe("buildArticleMetadata", () => {
  it("builds the full metadata object for an image cover", () => {
    expect(
      buildArticleMetadata({
        article,
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        registry: createAnfRegistry(),
      }),
    ).toEqual({
      excerpt: "A summary",
      thumbnailURL: "https://cdn.example.com/hero.jpg",
      authors: ["Jane Smith"],
      dateCreated: "2026-03-01T10:00:00.000Z",
      dateModified: "2026-03-06T09:00:00.000Z",
      datePublished: "2026-03-05T14:30:00.000Z",
      canonicalURL: "https://example.com/articles/hello",
      generatorIdentifier: "publish-to-apple-news",
      generatorName: "Publish to Apple News (Sanity)",
      generatorVersion: "1.0.0",
    });
  });

  it("omits absent optional fields", () => {
    expect(
      buildArticleMetadata({
        article: {
          identifier: "post-min",
          title: "Minimal",
          authors: [],
          body: [],
        },
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        registry: createAnfRegistry(),
      }),
    ).toEqual({
      generatorIdentifier: "publish-to-apple-news",
      generatorName: "Publish to Apple News (Sanity)",
      generatorVersion: "1.0.0",
    });
  });

  it("uses the still URL as the thumbnail for video covers and sets videoURL", () => {
    expect(
      buildArticleMetadata({
        article: {
          ...article,
          cover: {
            url: "https://cdn.example.com/movie.mp4",
            provider: "video_url",
            stillUrl: "https://cdn.example.com/poster.jpg",
          },
        },
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        registry: createAnfRegistry(),
      }),
    ).toMatchObject({
      thumbnailURL: "https://cdn.example.com/poster.jpg",
      videoURL: "https://cdn.example.com/movie.mp4",
    });
  });

  it("suppresses videoURL when the option is set", () => {
    expect(
      buildArticleMetadata({
        article: {
          ...article,
          cover: {
            url: "https://cdn.example.com/movie.mp4",
            provider: "video_url",
          },
        },
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        options: { suppressVideoURL: true },
        registry: createAnfRegistry(),
      }),
    ).not.toHaveProperty("videoURL");
  });

  it("omits videoURL when the video cover value is not a URL", () => {
    expect(
      buildArticleMetadata({
        article: {
          ...article,
          cover: {
            url: "43598ddf-390b-4f4d-bc0f-2321ce6f0ad8",
            provider: "video_url",
          },
        },
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        registry: createAnfRegistry(),
      }),
    ).not.toHaveProperty("videoURL");
  });

  it("bundles the thumbnail when remote images are disabled", () => {
    const registry = createAnfRegistry();
    const metadata = buildArticleMetadata({
      article,
      settings: {
        ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        useRemoteImages: false,
      },
      registry,
    });
    expect(metadata.thumbnailURL).toBe("bundle://hero.jpg");
    expect(getBundleEntries(registry)).toEqual([
      { filename: "hero.jpg", sourceUrl: "https://cdn.example.com/hero.jpg" },
    ]);
  });
});
