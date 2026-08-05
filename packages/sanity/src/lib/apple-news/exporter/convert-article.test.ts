import { describe, expect, it } from "vitest";

import { convertToAppleNewsFormat } from "./convert-article";
import type {
  AppleNewsArticleInput,
  PortableTextTextBlock,
} from "./input-types";
import { APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS } from "./input-types";

const paragraph = (text: string, style = "normal"): PortableTextTextBlock => ({
  _type: "block",
  style,
  children: [{ _type: "span", text }],
});

const listItem = (
  text: string,
  kind: "bullet" | "number",
): PortableTextTextBlock => ({
  _type: "block",
  style: "normal",
  listItem: kind,
  level: 1,
  children: [{ _type: "span", text }],
});

const baseArticle: AppleNewsArticleInput = {
  identifier: "post-1",
  title: "T",
  authors: [],
  body: [],
};

describe("convertToAppleNewsFormat", () => {
  it("drops a videoEmbed whose value is a bare Connatix media id", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [
          paragraph("Before."),
          {
            _type: "videoEmbed",
            url: "43598ddf-390b-4f4d-bc0f-2321ce6f0ad8",
          },
          paragraph("After."),
        ],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const serialized = JSON.stringify(document);
    expect(serialized).not.toContain("43598ddf");
    expect(serialized).toContain("Before.");
    expect(serialized).toContain("After.");
  });

  it("merges adjacent plain body paragraphs", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [paragraph("One."), paragraph("Two.")],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    expect(document.components).toEqual([
      {
        role: "title",
        text: "T",
        format: "html",
        textStyle: "default-title",
        layout: "title-layout",
      },
      {
        role: "body",
        text: "<p>One.</p><p>Two.</p>",
        format: "html",
        textStyle: "default-body",
        layout: "body-layout-last",
      },
    ]);
  });

  it("does not merge a list run into adjacent paragraphs", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [
          paragraph("Before."),
          listItem("One", "bullet"),
          listItem("Two", "bullet"),
          paragraph("After."),
        ],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const bodyTexts = document.components
      .filter((component) => component.role === "body")
      .map((component) => component.text);
    expect(bodyTexts).toEqual([
      "<p>Before.</p>",
      "<ul><li>One</li><li>Two</li></ul>",
      "<p>After.</p>",
    ]);
  });

  it("does not merge adjacent list runs of different types", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [listItem("First", "bullet"), listItem("Second", "number")],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const bodyTexts = document.components
      .filter((component) => component.role === "body")
      .map((component) => component.text);
    expect(bodyTexts).toEqual([
      "<ul><li>First</li></ul>",
      "<ol><li>Second</li></ol>",
    ]);
  });

  it("applies an automatic dropcap to a long first paragraph", () => {
    const longText = `Lorem ipsum dolor sit amet, ${"consectetur ".repeat(8)}end.`;
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [paragraph(longText), paragraph("Short follow-up.")],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const bodies = document.components.filter(
      (component) => component.role === "body",
    );
    expect(bodies[0]).toMatchObject({ textStyle: "dropcapBodyStyle" });
    expect(bodies[1]).toMatchObject({ textStyle: "default-body" });
  });

  it("does not apply an automatic dropcap below the minimum length", () => {
    const { document } = convertToAppleNewsFormat({
      article: { ...baseArticle, body: [paragraph("Too short.")] },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const body = document.components.find(
      (component) => component.role === "body",
    );
    expect(body).toMatchObject({ textStyle: "default-body" });
  });

  it("forces a dropcap for the explicit editor style, bypassing the minimum", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [
          paragraph("Short.", "dropcap"),
          paragraph("Also short.", "dropcap"),
        ],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const bodies = document.components.filter(
      (component) => component.role === "body",
    );
    // Only the first dropcap applies.
    expect(bodies[0]).toMatchObject({ textStyle: "dropcapBodyStyle" });
    expect(bodies[1]).toMatchObject({ textStyle: "default-body" });
  });

  it("inserts the pullquote at the top before the first body", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [paragraph("One."), paragraph("Two."), paragraph("Three.")],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: { pullquoteText: "A bold claim", pullquotePosition: "top" },
    });
    const pullquoteIndex = document.components.findIndex(
      (component) => component.role === "container",
    );
    expect(pullquoteIndex).toBe(1);
    expect(document.components[pullquoteIndex]).toMatchObject({
      anchor: { targetComponentIdentifier: "pullquoteAnchor" },
    });
    expect(document.components[pullquoteIndex + 1]).toMatchObject({
      role: "body",
      identifier: "pullquoteAnchor",
    });
  });

  it("inserts the pullquote before the middle body component", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [paragraph("One."), paragraph("Two."), paragraph("Three.")],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: { pullquoteText: "A bold claim", pullquotePosition: "middle" },
    });
    expect(document.components.map((component) => component.role)).toEqual([
      "title",
      "body",
      "container",
      "body",
    ]);
    expect(document.components[3]).toMatchObject({
      identifier: "pullquoteAnchor",
      text: "<p>Two.</p><p>Three.</p>",
    });
  });

  it("defaults the pullquote position to middle", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [paragraph("One."), paragraph("Two."), paragraph("Three.")],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: { pullquoteText: "A bold claim" },
    });
    expect(document.components.map((component) => component.role)).toEqual([
      "title",
      "body",
      "container",
      "body",
    ]);
    expect(document.components[3]).toMatchObject({
      identifier: "pullquoteAnchor",
      text: "<p>Two.</p><p>Three.</p>",
    });
  });

  it("inserts the pullquote before the last body component for bottom position", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [paragraph("One."), paragraph("Two."), paragraph("Three.")],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: { pullquoteText: "A bold claim", pullquotePosition: "bottom" },
    });
    expect(document.components.map((component) => component.role)).toEqual([
      "title",
      "body",
      "container",
      "body",
    ]);
    expect(document.components[1]).toMatchObject({
      text: "<p>One.</p><p>Two.</p>",
    });
    expect(document.components[3]).toMatchObject({
      identifier: "pullquoteAnchor",
      text: "<p>Three.</p>",
    });
  });

  it("anchors aligned images onto the adjacent body component", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [
          paragraph("Before."),
          {
            _type: "image",
            url: "https://cdn.example.com/side.jpg",
            alignment: "left",
          },
          paragraph("After."),
        ],
      },
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const image = document.components.find(
      (component) => component.role === "photo",
    );
    expect(image).toMatchObject({
      anchor: {
        targetComponentIdentifier: "component-1",
        targetAnchorPosition: "center",
        rangeStart: 0,
        rangeLength: 1,
      },
    });
    const target = document.components.find(
      (component) => component.identifier === "component-1",
    );
    expect(target).toMatchObject({ role: "body", text: "<p>After.</p>" });
  });

  it("inserts json templates at the configured position and at the end", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [paragraph("One."), paragraph("Two.")],
      },
      theme: {
        json_templates: {
          in_article: { role: "banner_advertisement" },
          end_of_article: { role: "container", components: [] },
        },
      },
      settings: {
        ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        inArticlePosition: 1,
      },
    });
    expect(document.components).toEqual([
      {
        role: "title",
        text: "T",
        format: "html",
        textStyle: "default-title",
        layout: "title-layout",
      },
      {
        role: "body",
        text: "<p>One.</p>",
        format: "html",
        textStyle: "default-body",
        layout: "body-layout",
      },
      { role: "banner_advertisement", layout: "full-width-layout" },
      {
        role: "body",
        text: "<p>Two.</p>",
        format: "html",
        textStyle: "default-body",
        layout: "body-layout-last",
      },
      { role: "container", components: [], layout: "full-width-layout" },
    ]);
    expect(document.componentLayouts).toMatchObject({
      "full-width-layout": { columnStart: 0, columnSpan: 7 },
    });
  });

  it("drops non-header components that duplicate the cover media", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        cover: { url: "https://cdn.example.com/hero.jpg", provider: "image" },
        body: [
          paragraph("One."),
          { _type: "image", url: "https://cdn.example.com/hero.jpg" },
          { _type: "image", url: "https://cdn.example.com/other.jpg" },
        ],
      },
      theme: undefined,
      settings: {
        ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        deduplicateCoverMedia: true,
      },
    });
    const photoUrls = document.components
      .filter((component) => component.role === "photo")
      .map((component) => component.URL);
    expect(photoUrls).toEqual(["https://cdn.example.com/other.jpg"]);
    expect(
      document.components.some((component) => component.role === "header"),
    ).toBe(true);
  });

  it("uses markdown format and no tag styles when HTML support is off", () => {
    const { document } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        body: [
          paragraph("Plain text."),
          {
            _type: "block",
            style: "h2",
            children: [{ _type: "span", text: "Heading" }],
          },
        ],
      },
      theme: undefined,
      settings: { ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS, htmlSupport: false },
    });
    expect(document.components).toContainEqual(
      expect.objectContaining({
        role: "body",
        text: "Plain text.",
        format: "markdown",
      }),
    );
    expect(document.components).toContainEqual(
      expect.objectContaining({
        role: "heading2",
        text: "## Heading",
        format: "markdown",
      }),
    );
    expect(document).not.toHaveProperty("textStyles");
  });

  it("emits a documentStyle dark conditional only when a dark background is set", () => {
    const plain = convertToAppleNewsFormat({
      article: baseArticle,
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    expect(plain.document.documentStyle).toEqual({
      backgroundColor: "#fafafa",
    });
    const dark = convertToAppleNewsFormat({
      article: baseArticle,
      theme: { body_background_color_dark: "#000000" },
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    expect(dark.document.documentStyle).toEqual({
      backgroundColor: "#fafafa",
      conditional: [
        {
          backgroundColor: "#000000",
          conditions: { minSpecVersion: "1.14", preferredColorScheme: "dark" },
        },
      ],
    });
  });

  it("collects bundle entries when remote images are disabled", () => {
    const { document, bundles } = convertToAppleNewsFormat({
      article: {
        ...baseArticle,
        cover: { url: "https://cdn.example.com/hero.jpg", provider: "image" },
        body: [{ _type: "image", url: "https://cdn.example.com/inline.jpg" }],
      },
      theme: undefined,
      settings: {
        ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        useRemoteImages: false,
      },
    });
    // Body components convert before meta components, so the inline image bundles first.
    expect(bundles).toEqual([
      {
        filename: "inline.jpg",
        sourceUrl: "https://cdn.example.com/inline.jpg",
      },
      { filename: "hero.jpg", sourceUrl: "https://cdn.example.com/hero.jpg" },
    ]);
    expect(document.metadata.thumbnailURL).toBe("bundle://hero.jpg");
  });

  it("converts a complete realistic article", () => {
    const article: AppleNewsArticleInput = {
      identifier: "post-abc123",
      title: "Hello & Welcome",
      canonicalUrl: "https://example.com/articles/hello",
      language: "en",
      excerpt: "A summary",
      authors: ["Jane Smith"],
      publishedAt: "2026-03-05T14:30:00.000Z",
      createdAt: "2026-03-01T10:00:00.000Z",
      modifiedAt: "2026-03-06T09:00:00.000Z",
      cover: {
        url: "https://cdn.example.com/hero.jpg",
        caption: "A hero",
        provider: "image",
      },
      body: [
        paragraph("First paragraph."),
        {
          _type: "block",
          style: "h2",
          children: [{ _type: "span", text: "Section <Two>" }],
        },
        {
          _type: "block",
          style: "normal",
          listItem: "bullet",
          level: 1,
          children: [{ _type: "span", text: "One" }],
        },
        {
          _type: "block",
          style: "normal",
          listItem: "bullet",
          level: 1,
          children: [{ _type: "span", text: "Two" }],
        },
        paragraph("Quoted", "blockquote"),
        { _type: "videoEmbed", url: "https://www.youtube.com/watch?v=abc123" },
        paragraph("Closing thoughts."),
      ],
    };
    const { document, bundles } = convertToAppleNewsFormat({
      article,
      theme: undefined,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      options: { slugText: "Politics" },
    });
    expect(bundles).toEqual([]);
    expect(document).toEqual({
      version: "1.11",
      identifier: "post-abc123",
      language: "en",
      title: "Hello & Welcome",
      documentStyle: { backgroundColor: "#fafafa" },
      layout: { columns: 7, width: 1024, margin: 100, gutter: 20 },
      components: [
        {
          role: "header",
          layout: "headerPhotoLayout",
          components: [
            {
              role: "photo",
              URL: "https://cdn.example.com/hero.jpg",
              layout: "headerPhotoLayoutWithCaption",
              caption: {
                format: "html",
                text: "A hero",
                textStyle: { fontName: "AvenirNext-Italic" },
              },
            },
            {
              role: "caption",
              text: "A hero",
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
        },
        {
          role: "heading",
          text: "Politics",
          textStyle: "default-slug",
          layout: "slug-layout",
        },
        {
          role: "title",
          text: "Hello &amp; Welcome",
          format: "html",
          textStyle: "default-title",
          layout: "title-layout",
        },
        {
          role: "author",
          text: "By Jane Smith",
          format: "html",
          textStyle: "default-author",
          layout: "author-layout",
        },
        {
          role: "byline",
          text: "Mar 5, 2026 | 2:30 PM",
          textStyle: "default-date",
          layout: "date-layout",
        },
        {
          role: "body",
          text: "<p>First paragraph.</p>",
          format: "html",
          textStyle: "default-body",
          layout: "body-layout",
        },
        {
          role: "heading2",
          text: "Section &lt;Two&gt;",
          format: "html",
          textStyle: "default-heading-2",
          layout: "heading-layout-2",
        },
        {
          role: "body",
          text: "<ul><li>One</li><li>Two</li></ul>",
          format: "html",
          textStyle: "default-body",
          layout: "body-layout",
        },
        {
          role: "container",
          layout: {
            columnStart: 0,
            columnSpan: 6,
            margin: { top: 20, bottom: 20 },
          },
          style: {
            backgroundColor: "#e1e1e1",
            border: {
              all: { width: 3, style: "solid", color: "#4f4f4f" },
              top: false,
              bottom: false,
              right: false,
            },
          },
          components: [
            {
              role: "quote",
              text: "<p>Quoted</p>",
              format: "html",
              layout: "blockquote-layout",
              textStyle: "default-blockquote-left",
            },
          ],
        },
        {
          role: "embedwebvideo",
          aspectRatio: 1.777,
          URL: "https://www.youtube.com/embed/abc123",
          layout: "embed-web-video-layout",
        },
        {
          role: "body",
          text: "<p>Closing thoughts.</p>",
          format: "html",
          textStyle: "default-body",
          layout: "body-layout-last",
        },
      ],
      componentTextStyles: {
        "default-body": {
          textAlignment: "left",
          fontName: "AvenirNext-Regular",
          fontSize: 18,
          tracking: 0,
          lineHeight: 24,
          textColor: "#4f4f4f",
          linkStyle: { textColor: "#428bca" },
          paragraphSpacingBefore: 18,
          paragraphSpacingAfter: 18,
        },
        "default-heading-2": {
          textAlignment: "left",
          fontName: "AvenirNext-Bold",
          fontSize: 32,
          lineHeight: 36,
          textColor: "#333333",
          tracking: 0,
        },
        "default-blockquote-left": {
          textAlignment: "left",
          fontName: "AvenirNext-Regular",
          fontSize: 18,
          tracking: 0,
          lineHeight: 24,
          textColor: "#4f4f4f",
        },
        "default-slug": {
          textAlignment: "left",
          fontName: "AvenirNext-Medium",
          fontSize: 20,
          tracking: 0,
          lineHeight: 26,
          textColor: "#4f4f4f",
        },
        "default-title": {
          textAlignment: "left",
          fontName: "AvenirNext-Bold",
          fontSize: 48,
          lineHeight: 52,
          textColor: "#333333",
          tracking: 0,
        },
        "default-author": {
          textAlignment: "left",
          fontName: "AvenirNext-Medium",
          fontSize: 13,
          tracking: 0,
          lineHeight: 24,
          textColor: "#7c7c7c",
        },
        "default-date": {
          textAlignment: "left",
          fontName: "AvenirNext-Medium",
          fontSize: 13,
          tracking: 0,
          lineHeight: 24,
          textColor: "#7c7c7c",
        },
      },
      textStyles: {
        "default-tag-cite": {
          textAlignment: "left",
          fontName: "AvenirNext-Italic",
          fontSize: 16,
          tracking: 0,
          lineHeight: 24,
          textColor: "#4f4f4f",
        },
        "default-tag-code": {
          textAlignment: "left",
          fontName: "Menlo-Regular",
          fontSize: 16,
          tracking: 0,
          lineHeight: 20,
          textColor: "#4f4f4f",
        },
        "default-tag-pre": {
          textAlignment: "left",
          fontName: "Menlo-Regular",
          fontSize: 16,
          tracking: 0,
          lineHeight: 20,
          textColor: "#4f4f4f",
          paragraphSpacingBefore: 18,
          paragraphSpacingAfter: 18,
        },
        "default-tag-samp": {
          textAlignment: "left",
          fontName: "Menlo-Regular",
          fontSize: 16,
          tracking: 0,
          lineHeight: 20,
          textColor: "#4f4f4f",
        },
      },
      componentLayouts: {
        "body-layout": {
          columnStart: 0,
          columnSpan: 6,
          margin: { top: 12, bottom: 12 },
        },
        "heading-layout-2": {
          columnStart: 0,
          columnSpan: 6,
          margin: { top: 15, bottom: 15 },
        },
        "blockquote-layout": {
          contentInset: { top: true, bottom: true, left: true, right: true },
        },
        "embed-web-video-layout": { margin: { top: 18, bottom: 18 } },
        headerPhotoLayout: {
          ignoreDocumentMargin: true,
          columnStart: 0,
          columnSpan: 7,
        },
        headerPhotoLayoutWithCaption: {
          ignoreDocumentMargin: true,
          columnStart: 0,
          columnSpan: 7,
        },
        "slug-layout": { margin: { top: 30, bottom: 0 } },
        "title-layout": { margin: { top: 30, bottom: 0 } },
        "author-layout": {
          columnStart: 0,
          columnSpan: 7,
          margin: { top: 10 },
        },
        "date-layout": {
          columnStart: 0,
          columnSpan: 7,
          margin: { bottom: 10 },
        },
        "body-layout-last": {
          columnStart: 0,
          columnSpan: 6,
          margin: { top: 12, bottom: 30 },
        },
      },
      metadata: {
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
      },
    });
  });
});
