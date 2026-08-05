import { describe, expect, it } from "vitest";

import { resolveTheme } from "../../theme";
import type { AppleNewsArticleInput } from "../input-types";
import { APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS } from "../input-types";
import { createAnfRegistry } from "../registry";
import { buildMetaComponents } from "./meta-components";

const article: AppleNewsArticleInput = {
  identifier: "post-abc123",
  title: "Hello World",
  authors: ["Jane Smith", "John Doe"],
  publishedAt: "2026-03-05T14:30:00.000Z",
  cover: {
    url: "https://cdn.example.com/hero.jpg",
    caption: "A hero image",
    provider: "image",
  },
  body: [],
};

describe("buildMetaComponents", () => {
  it("renders the default order and skips empty components", () => {
    const components = buildMetaComponents({
      article,
      theme: resolveTheme(undefined),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    // Default order is cover, slug, title, author, date; slug is empty.
    expect(components.map((component) => component.role)).toEqual([
      "header",
      "title",
      "author",
      "byline",
    ]);
  });

  it("includes the slug when slug text is provided", () => {
    const components = buildMetaComponents({
      article,
      theme: resolveTheme(undefined),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: { slugText: "Politics" },
    });
    expect(components[1]).toEqual({
      role: "heading",
      text: "Politics",
      textStyle: "default-slug",
      layout: "slug-layout",
    });
  });

  it("renders a combined byline instead of author and date when ordered", () => {
    const components = buildMetaComponents({
      article,
      theme: resolveTheme({ meta_component_order: ["title", "byline"] }),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    expect(components).toHaveLength(2);
    expect(components[1]).toEqual({
      role: "byline",
      text: "By Jane Smith and John Doe | Mar 5, 2026 | 2:30 PM",
      format: "html",
      textStyle: "default-byline",
      layout: "byline-layout",
    });
  });

  it("prefers the custom byline over the generated one", () => {
    const components = buildMetaComponents({
      article: { ...article, customByline: "Special Correspondent" },
      theme: resolveTheme({ meta_component_order: ["byline"] }),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    expect(components[0]).toMatchObject({ text: "Special Correspondent" });
  });

  it("builds the cover header with parallax and caption", () => {
    const registry = createAnfRegistry();
    const components = buildMetaComponents({
      article,
      theme: resolveTheme(undefined),
      registry,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    expect(components[0]).toEqual({
      role: "header",
      layout: "headerPhotoLayout",
      components: [
        {
          role: "photo",
          URL: "https://cdn.example.com/hero.jpg",
          layout: "headerPhotoLayoutWithCaption",
          caption: {
            format: "html",
            text: "A hero image",
            textStyle: { fontName: "AvenirNext-Italic" },
          },
        },
        {
          role: "caption",
          text: "A hero image",
          format: "html",
          textStyle: {
            textAlignment: "left",
            fontName: "AvenirNext-Italic",
            fontSize: 16,
            tracking: 0,
            lineHeight: 24,
            textColor: "#4f4f4f",
          },
          layout: {
            ignoreDocumentMargin: true,
            margin: { bottom: 25 },
          },
        },
      ],
      behavior: { type: "parallax", factor: 0.8 },
    });
    expect(registry.componentLayouts.get("headerPhotoLayout")).toEqual({
      ignoreDocumentMargin: true,
      columnStart: 0,
      columnSpan: 7,
    });
  });

  it("omits the cover caption when the theme disables it", () => {
    const components = buildMetaComponents({
      article,
      theme: resolveTheme({ cover_caption: false }),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    const header = components[0];
    expect(header?.components).toEqual([
      {
        role: "photo",
        URL: "https://cdn.example.com/hero.jpg",
        layout: "headerPhotoLayout",
      },
    ]);
  });

  it("uses the below-text layout when the cover is not first in order", () => {
    const registry = createAnfRegistry();
    const components = buildMetaComponents({
      article,
      theme: resolveTheme({ meta_component_order: ["title", "cover"] }),
      registry,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    expect(components[1]).toMatchObject({
      role: "header",
      layout: "headerBelowTextPhotoLayout",
    });
    expect(registry.componentLayouts.get("headerBelowTextPhotoLayout")).toEqual(
      {
        ignoreDocumentMargin: true,
        columnStart: 0,
        columnSpan: 7,
        margin: { top: 30 },
      },
    );
  });

  it("renders a video cover with a bundleable still URL", () => {
    const components = buildMetaComponents({
      article: {
        ...article,
        cover: {
          url: "https://cdn.example.com/movie.mp4",
          provider: "video_url",
          stillUrl: "https://cdn.example.com/poster.jpg",
        },
      },
      theme: resolveTheme(undefined),
      registry: createAnfRegistry(),
      settings: {
        ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        useRemoteImages: false,
      },
      options: {},
    });
    const header = components[0];
    // The video URL is never bundled; only the poster is.
    expect(header?.components).toEqual([
      {
        role: "video",
        URL: "https://cdn.example.com/movie.mp4",
        stillURL: "bundle://poster.jpg",
        layout: "headerPhotoLayout",
      },
    ]);
  });

  it("renders an embedded web video cover", () => {
    const components = buildMetaComponents({
      article: {
        ...article,
        cover: {
          url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          provider: "embedwebvideo",
        },
      },
      theme: resolveTheme(undefined),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    const header = components[0];
    expect(header?.components).toEqual([
      {
        role: "embedwebvideo",
        URL: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        aspectRatio: 1.777,
        layout: "headerPhotoLayout",
      },
    ]);
  });

  it("renders the intro when present and ordered", () => {
    const components = buildMetaComponents({
      article: { ...article, intro: "An introduction." },
      theme: resolveTheme({ meta_component_order: ["intro"] }),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    expect(components).toEqual([
      {
        role: "intro",
        text: "An introduction.",
        textStyle: "default-intro",
      },
    ]);
  });

  it("escapes HTML entities in generated author text", () => {
    const components = buildMetaComponents({
      article: { ...article, authors: ["Smith & Jones"] },
      theme: resolveTheme({ meta_component_order: ["author"] }),
      registry: createAnfRegistry(),
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: {},
    });
    expect(components[0]).toMatchObject({ text: "By Smith &amp; Jones" });
  });
});
