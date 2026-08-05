import { describe, expect, it } from "vitest";

import {
  buildOembedRequestUrl,
  isAllowedOembedEmbedSrc,
  resolveOembedProvider,
} from "./oembed-providers";
import type { OembedProvider } from "./oembed-providers";

const youtubeProvider: OembedProvider = {
  id: "youtube",
  name: "YouTube",
  hostnames: ["youtu.be", "youtube.com"],
  endpoint: "https://www.youtube.com/oembed",
  embedHosts: ["youtube.com", "youtube-nocookie.com"],
};

describe("resolveOembedProvider", () => {
  it("resolves a YouTube watch URL", () => {
    expect(
      resolveOembedProvider("https://www.youtube.com/watch?v=abc")?.id,
    ).toBe("youtube");
  });

  it("resolves a youtu.be short URL", () => {
    expect(resolveOembedProvider("https://youtu.be/abc")?.id).toBe("youtube");
  });

  it("resolves a Vimeo URL", () => {
    expect(resolveOembedProvider("https://vimeo.com/76979871")?.id).toBe(
      "vimeo",
    );
  });

  it("resolves a Scribd document URL", () => {
    expect(
      resolveOembedProvider("https://www.scribd.com/document/123/Title")?.id,
    ).toBe("scribd");
  });

  it("resolves an open.spotify.com URL", () => {
    expect(
      resolveOembedProvider("https://open.spotify.com/episode/abc")?.id,
    ).toBe("spotify");
  });

  it("returns undefined for a Spotify for Podcasters embed URL", () => {
    expect(
      resolveOembedProvider(
        "https://creators.spotify.com/pod/profile/luther-abel/embed/episodes/abc/a-def",
      ),
    ).toBeUndefined();
  });

  it("returns undefined for the legacy podcasters.spotify.com host", () => {
    expect(
      resolveOembedProvider(
        "https://podcasters.spotify.com/pod/profile/luther-abel/embed/episodes/abc",
      ),
    ).toBeUndefined();
  });

  it("returns undefined for the legacy anchor.fm host", () => {
    expect(
      resolveOembedProvider("https://anchor.fm/luther-abel/embed/episodes/abc"),
    ).toBeUndefined();
  });

  it("returns undefined for a host not on the allowlist", () => {
    expect(resolveOembedProvider("https://example.com/post/1")).toBeUndefined();
  });

  it("returns undefined for a token-gated provider (Instagram)", () => {
    expect(
      resolveOembedProvider("https://www.instagram.com/p/AbC/"),
    ).toBeUndefined();
  });

  it("returns undefined for a pasted iframe snippet", () => {
    expect(
      resolveOembedProvider(
        '<iframe src="https://e.infogram.com/abc"></iframe>',
      ),
    ).toBeUndefined();
  });
});

describe("buildOembedRequestUrl", () => {
  it("appends the encoded URL and json format to the provider endpoint", () => {
    expect(
      buildOembedRequestUrl(youtubeProvider, "https://youtu.be/abc?t=1"),
    ).toBe(
      "https://www.youtube.com/oembed?url=https%3A%2F%2Fyoutu.be%2Fabc%3Ft%3D1&format=json",
    );
  });
});

describe("isAllowedOembedEmbedSrc", () => {
  it("allows an https src on a listed embed host", () => {
    expect(
      isAllowedOembedEmbedSrc("https://player.vimeo.com/video/123", [
        "player.vimeo.com",
      ]),
    ).toBe(true);
  });

  it("allows an https src on a subdomain of a listed host", () => {
    expect(
      isAllowedOembedEmbedSrc("https://geo.dailymotion.com/player.html", [
        "dailymotion.com",
      ]),
    ).toBe(true);
  });

  it("rejects a non-https src", () => {
    expect(
      // eslint-disable-next-line sonarjs/no-clear-text-protocols, unicorn/prefer-https -- fixture verifying http:// is rejected
      isAllowedOembedEmbedSrc("http://player.vimeo.com/video/123", [
        "player.vimeo.com",
      ]),
    ).toBe(false);
  });

  it("rejects a src on a host that is not listed", () => {
    expect(
      isAllowedOembedEmbedSrc("https://evil.example.com/embed", [
        "player.vimeo.com",
      ]),
    ).toBe(false);
  });

  it("rejects a non-URL value", () => {
    expect(isAllowedOembedEmbedSrc("not a url", ["player.vimeo.com"])).toBe(
      false,
    );
  });
});
