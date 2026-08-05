import { describe, expect, it } from "vitest";

import { createAnfRegistry } from "../registry";
import {
  buildEmbedBlockComponent,
  buildPdfEmbedComponent,
  buildSocialEmbedComponent,
  buildVideoEmbedComponent,
  parseYouTubeVideoId,
  parseVimeoVideoId,
} from "./embeds";

describe("parseYouTubeVideoId", () => {
  it("parses watch URLs", () => {
    expect(
      parseYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    ).toBe("dQw4w9WgXcQ");
  });

  it("parses short youtu.be URLs", () => {
    expect(parseYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
  });

  it("parses shorts URLs", () => {
    expect(
      parseYouTubeVideoId("https://www.youtube.com/shorts/abc123XYZ_-"),
    ).toBe("abc123XYZ_-");
  });

  it("parses embed URLs", () => {
    expect(
      parseYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ"),
    ).toBe("dQw4w9WgXcQ");
  });

  it("returns undefined for non-YouTube URLs", () => {
    expect(parseYouTubeVideoId("https://vimeo.com/123456")).toBeUndefined();
  });
});

describe("parseVimeoVideoId", () => {
  it("parses vimeo.com URLs", () => {
    expect(parseVimeoVideoId("https://vimeo.com/123456789")).toBe("123456789");
  });

  it("parses player.vimeo.com URLs", () => {
    expect(parseVimeoVideoId("https://player.vimeo.com/video/123456789")).toBe(
      "123456789",
    );
  });

  it("returns undefined for other hosts", () => {
    expect(
      parseVimeoVideoId("https://www.youtube.com/watch?v=abc"),
    ).toBeUndefined();
  });

  it("returns undefined for spoofed hosts ending in vimeo.com", () => {
    expect(parseVimeoVideoId("https://notvimeo.com/123456789")).toBeUndefined();
  });
});

describe("buildVideoEmbedComponent", () => {
  it("maps YouTube URLs to embedwebvideo", () => {
    const registry = createAnfRegistry();
    expect(
      buildVideoEmbedComponent({
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        registry,
      }),
    ).toEqual({
      role: "embedwebvideo",
      aspectRatio: 1.777,
      URL: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      layout: "embed-web-video-layout",
    });
    expect(registry.componentLayouts.get("embed-web-video-layout")).toEqual({
      margin: { top: 18, bottom: 18 },
    });
  });

  it("maps Vimeo URLs to the Vimeo player", () => {
    const registry = createAnfRegistry();
    expect(
      buildVideoEmbedComponent({
        url: "https://vimeo.com/123456789",
        registry,
      }),
    ).toMatchObject({
      role: "embedwebvideo",
      URL: "https://player.vimeo.com/video/123456789",
    });
  });

  it("falls back to a generic embed container for Aniview URLs", () => {
    const registry = createAnfRegistry();
    const component = buildVideoEmbedComponent({
      url: "https://play.aniview.com/some/video",
      registry,
    });
    expect(component).toEqual({
      role: "container",
      layout: "embed-generic-layout",
      components: [
        {
          role: "body",
          text: '<a href="https://play.aniview.com/some/video">View on the original site.</a>',
          format: "html",
          textStyle: { fontSize: 14 },
        },
      ],
    });
  });
});

describe("buildSocialEmbedComponent", () => {
  it("normalizes x.com status URLs to twitter.com tweets", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://x.com/someuser/status/1234567890",
        registry,
      }),
    ).toEqual({
      role: "tweet",
      URL: "https://twitter.com/someuser/status/1234567890",
      layout: "tweet-layout",
    });
    expect(registry.componentLayouts.get("tweet-layout")).toEqual({
      margin: { top: 30, bottom: 30 },
    });
  });

  it("keeps twitter.com status URLs as tweets", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://twitter.com/someuser/statuses/42",
        registry,
      }),
    ).toMatchObject({
      role: "tweet",
      URL: "https://twitter.com/someuser/status/42",
    });
  });

  it("maps Instagram URLs", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://www.instagram.com/p/Cabc123/",
        registry,
      }),
    ).toEqual({
      role: "instagram",
      URL: "https://www.instagram.com/p/Cabc123/",
    });
  });

  it("maps TikTok URLs", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://www.tiktok.com/@user/video/1234567890",
        registry,
      }),
    ).toEqual({
      role: "tiktok",
      URL: "https://www.tiktok.com/@user/video/1234567890",
    });
  });

  it("maps Facebook URLs", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://www.facebook.com/user/posts/123",
        registry,
      }),
    ).toEqual({
      role: "facebook_post",
      URL: "https://www.facebook.com/user/posts/123",
    });
  });

  it("maps fb.watch URLs", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://fb.watch/abc123/",
        registry,
      }),
    ).toEqual({
      role: "facebook_post",
      URL: "https://fb.watch/abc123/",
    });
  });

  it("maps Apple Podcasts URLs", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://podcasts.apple.com/us/podcast/show/id123",
        registry,
      }),
    ).toEqual({
      role: "podcast",
      URL: "https://podcasts.apple.com/us/podcast/show/id123",
    });
  });

  it("falls back to a generic container for unknown hosts", () => {
    const registry = createAnfRegistry();
    expect(
      buildSocialEmbedComponent({
        url: "https://example.com/post/1",
        registry,
      }),
    ).toMatchObject({ role: "container" });
  });
});

describe("buildEmbedBlockComponent", () => {
  it("extracts the iframe src and maps YouTube embeds to embedwebvideo", () => {
    const registry = createAnfRegistry();
    expect(
      buildEmbedBlockComponent({
        embed:
          '<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" width="560"></iframe>',
        registry,
      }),
    ).toMatchObject({
      role: "embedwebvideo",
      URL: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("builds a generic container with a provider name and title", () => {
    const registry = createAnfRegistry();
    expect(
      buildEmbedBlockComponent({
        embed: '<iframe src="https://e.infogram.com/chart-abc"></iframe>',
        title: "Poll Results",
        registry,
      }),
    ).toEqual({
      role: "container",
      layout: "embed-generic-layout",
      components: [
        { role: "heading2", text: "Poll Results", format: "html" },
        {
          role: "body",
          text: '<a href="https://e.infogram.com/chart-abc">View on Infogram.</a>',
          format: "html",
          textStyle: { fontSize: 14 },
        },
      ],
    });
  });

  it("accepts a bare URL as the embed value", () => {
    const registry = createAnfRegistry();
    expect(
      buildEmbedBlockComponent({
        embed: "https://open.spotify.com/embed/track/abc",
        registry,
      }),
    ).toMatchObject({
      components: [
        expect.objectContaining({
          text: '<a href="https://open.spotify.com/embed/track/abc">View on Spotify.</a>',
        }),
      ],
    });
  });

  it("returns undefined when no URL can be extracted", () => {
    const registry = createAnfRegistry();
    expect(
      buildEmbedBlockComponent({ embed: "not an embed", registry }),
    ).toBeUndefined();
  });
});

describe("buildPdfEmbedComponent", () => {
  it("links to the resolved file URL", () => {
    const registry = createAnfRegistry();
    expect(
      buildPdfEmbedComponent({
        block: {
          _type: "pdfEmbed",
          title: "Annual Report",
          fileUrl: "https://cdn.example.com/report.pdf",
        },
        registry,
      }),
    ).toEqual({
      role: "container",
      layout: "embed-generic-layout",
      components: [
        { role: "heading2", text: "Annual Report", format: "html" },
        {
          role: "body",
          text: '<a href="https://cdn.example.com/report.pdf">View on the original site.</a>',
          format: "html",
          textStyle: { fontSize: 14 },
        },
      ],
    });
  });

  it("labels Scribd-only embeds with the Scribd provider", () => {
    const registry = createAnfRegistry();
    expect(
      buildPdfEmbedComponent({
        block: {
          _type: "pdfEmbed",
          scribdUrl: "https://www.scribd.com/document/123/doc",
        },
        registry,
      }),
    ).toMatchObject({
      components: [
        expect.objectContaining({
          text: '<a href="https://www.scribd.com/document/123/doc">View on Scribd.</a>',
        }),
      ],
    });
  });

  it("returns undefined when there is no URL", () => {
    const registry = createAnfRegistry();
    expect(
      buildPdfEmbedComponent({ block: { _type: "pdfEmbed" }, registry }),
    ).toBeUndefined();
  });
});
