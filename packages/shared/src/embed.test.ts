import { describe, expect, it } from "vitest";

import {
  extractIframeSrc,
  getFacebookEmbedSrc,
  resolveSocialEmbed,
} from "./embed";

describe("resolveSocialEmbed", () => {
  it("resolves an X status URL with its post ID", () => {
    expect(resolveSocialEmbed("https://x.com/jack/status/20")).toEqual({
      platformId: "twitter",
      platformName: "X",
      postId: "20",
    });
  });

  it("resolves a twitter.com status URL", () => {
    expect(
      resolveSocialEmbed("https://twitter.com/jack/status/20")?.postId,
    ).toBe("20");
  });

  it("resolves an Instagram reel shortcode", () => {
    expect(
      resolveSocialEmbed("https://www.instagram.com/reel/AbC/")?.postId,
    ).toBe("AbC");
  });

  it("resolves a TikTok video ID", () => {
    expect(
      resolveSocialEmbed("https://www.tiktok.com/@user/video/999")?.postId,
    ).toBe("999");
  });

  it("resolves a Facebook post URL without requiring a post ID", () => {
    expect(resolveSocialEmbed("https://www.facebook.com/x/posts/1")).toEqual({
      platformId: "facebook",
      platformName: "Facebook",
    });
  });

  it("returns undefined for an unsupported host", () => {
    expect(resolveSocialEmbed("https://example.com/post/1")).toBeUndefined();
  });

  it("returns undefined when a non-Facebook post ID is missing", () => {
    expect(resolveSocialEmbed("https://x.com/jack")).toBeUndefined();
  });
});

describe("getFacebookEmbedSrc", () => {
  it("encodes the original URL into the plugin URL", () => {
    expect(getFacebookEmbedSrc("https://www.facebook.com/x/posts/1")).toContain(
      encodeURIComponent("https://www.facebook.com/x/posts/1"),
    );
  });
});

describe("extractIframeSrc", () => {
  it("extracts the src from an iframe snippet", () => {
    expect(
      extractIframeSrc('<iframe src="https://e.infogram.com/abc"></iframe>'),
    ).toBe("https://e.infogram.com/abc");
  });

  it("returns a bare URL unchanged", () => {
    expect(extractIframeSrc("https://e.infogram.com/abc")).toBe(
      "https://e.infogram.com/abc",
    );
  });

  it("returns undefined for non-URL, non-iframe input", () => {
    expect(extractIframeSrc("just text")).toBeUndefined();
  });
});
