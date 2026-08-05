import { describe, expect, it } from "vitest";

import {
  extractAniviewVideoId,
  extractConnatixVideoId,
  extractVimeoVideoId,
  extractYouTubeVideoId,
  resolveVideoEmbedSource,
  resolveVideoEmbedSrc,
} from "./video-embed";

describe("extractYouTubeVideoId", () => {
  it("extracts the id from a watch URL", () => {
    expect(
      extractYouTubeVideoId("https://www.youtube.com/watch?v=BqdeT3WNOSI"),
    ).toBe("BqdeT3WNOSI");
  });

  it("extracts the id from a short-link URL", () => {
    expect(extractYouTubeVideoId("https://youtu.be/BqdeT3WNOSI?t=10")).toBe(
      "BqdeT3WNOSI",
    );
  });

  it("extracts the id from an embed URL", () => {
    expect(
      extractYouTubeVideoId("https://www.youtube.com/embed/BqdeT3WNOSI"),
    ).toBe("BqdeT3WNOSI");
  });

  it("extracts the id from a shorts URL", () => {
    expect(
      extractYouTubeVideoId("https://youtube.com/shorts/BqdeT3WNOSI"),
    ).toBe("BqdeT3WNOSI");
  });

  it("returns undefined for a watch URL without a video id", () => {
    expect(
      extractYouTubeVideoId("https://www.youtube.com/feed/trending"),
    ).toBeUndefined();
  });

  it("returns undefined for non-YouTube URLs", () => {
    expect(
      extractYouTubeVideoId("https://vimeo.com/123456789"),
    ).toBeUndefined();
    expect(
      extractYouTubeVideoId("https://example.com/watch?v=abcdef1"),
    ).toBeUndefined();
    expect(extractYouTubeVideoId("not a url")).toBeUndefined();
  });
});

describe("extractVimeoVideoId", () => {
  it("extracts the id from a video URL", () => {
    expect(extractVimeoVideoId("https://vimeo.com/123456789")).toBe(
      "123456789",
    );
  });

  it("extracts the id from a channel video URL", () => {
    expect(
      extractVimeoVideoId("https://vimeo.com/channels/staffpicks/123456789"),
    ).toBe("123456789");
  });

  it("returns undefined for non-Vimeo URLs", () => {
    expect(
      extractVimeoVideoId("https://www.youtube.com/watch?v=BqdeT3WNOSI"),
    ).toBeUndefined();
  });
});

describe("extractAniviewVideoId", () => {
  it("extracts a 24-char hex id from the path", () => {
    expect(
      extractAniviewVideoId(
        "https://aniview.com/video/60d5e58543972f2377389576",
      ),
    ).toBe("60d5e58543972f2377389576");
  });

  it("extracts an id from a query param", () => {
    expect(extractAniviewVideoId("https://aniview.com/watch?v=abc123")).toBe(
      "abc123",
    );
  });

  it("falls back to the last path segment", () => {
    expect(extractAniviewVideoId("https://aniview.com/videos/my-clip")).toBe(
      "my-clip",
    );
  });

  it("returns undefined for non-Aniview URLs", () => {
    expect(
      extractAniviewVideoId("https://vimeo.com/123456789"),
    ).toBeUndefined();
    expect(extractAniviewVideoId("not a url")).toBeUndefined();
  });
});

describe("extractConnatixVideoId", () => {
  it("accepts a bare media id, trimming whitespace", () => {
    expect(
      extractConnatixVideoId(" 43598ddf-390b-4f4d-bc0f-2321ce6f0ad8 "),
    ).toBe("43598ddf-390b-4f4d-bc0f-2321ce6f0ad8");
  });

  it("leaves Connatix direct-file URLs to native playback", () => {
    expect(
      extractConnatixVideoId(
        "https://vid.connatix.com/43598ddf-390b-4f4d-bc0f-2321ce6f0ad8/mmid-85a2770e-aa3a-c7ca-05bb-40461136970a/1080_h264.mp4",
      ),
    ).toBeUndefined();
  });

  it("rejects values that are not GUIDs", () => {
    expect(extractConnatixVideoId("not-an-id")).toBeUndefined();
    expect(extractConnatixVideoId("")).toBeUndefined();
  });
});

describe("resolveVideoEmbedSrc", () => {
  it("builds a privacy-enhanced YouTube embed URL", () => {
    expect(
      resolveVideoEmbedSrc("https://www.youtube.com/watch?v=BqdeT3WNOSI", {
        autoplay: true,
      }),
    ).toBe(
      "https://www.youtube-nocookie.com/embed/BqdeT3WNOSI?autoplay=1&mute=1&playsinline=1&rel=0",
    );
  });

  it("builds a Vimeo player URL without autoplay by default", () => {
    expect(resolveVideoEmbedSrc("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789?autoplay=0",
    );
  });

  it("returns undefined for direct media file URLs", () => {
    expect(
      resolveVideoEmbedSrc("https://cdn.example.com/episode.mp4"),
    ).toBeUndefined();
  });

  it("passes a JW Player URL through unchanged", () => {
    expect(
      resolveVideoEmbedSrc("https://cdn.jwplayer.com/players/Oth9yGTW.html"),
    ).toBe("https://cdn.jwplayer.com/players/Oth9yGTW.html");
  });

  it("returns undefined for Connatix direct-file URLs", () => {
    expect(
      resolveVideoEmbedSrc(
        "https://vid.connatix.com/43598ddf-390b-4f4d-bc0f-2321ce6f0ad8/mmid-85a2770e-aa3a-c7ca-05bb-40461136970a/1080_h264.mp4",
      ),
    ).toBeUndefined();
  });

  it("returns undefined for bare Connatix media ids", () => {
    expect(
      resolveVideoEmbedSrc("43598ddf-390b-4f4d-bc0f-2321ce6f0ad8"),
    ).toBeUndefined();
  });
});

describe("resolveVideoEmbedSource", () => {
  it("resolves a JW Player url to the jwplayer kind", () => {
    expect(
      resolveVideoEmbedSource({
        url: "https://cdn.jwplayer.com/players/Oth9yGTW.html",
      }),
    ).toEqual({
      kind: "jwplayer",
      url: "https://cdn.jwplayer.com/players/Oth9yGTW.html",
    });
  });

  it("resolves an Aniview url to the aniview kind", () => {
    expect(
      resolveVideoEmbedSource({
        url: "https://aniview.com/video/60d5e58543972f2377389576",
      }),
    ).toEqual({
      kind: "aniview",
      url: "https://aniview.com/video/60d5e58543972f2377389576",
    });
  });

  it("resolves a Connatix direct-file url to the player kind", () => {
    const url =
      "https://vid.connatix.com/43598ddf-390b-4f4d-bc0f-2321ce6f0ad8/mmid-85a2770e-aa3a-c7ca-05bb-40461136970a/1080_h264.mp4";

    expect(resolveVideoEmbedSource({ url })).toEqual({
      kind: "player",
      src: url,
    });
  });

  it("resolves a bare Connatix media id to the connatix kind", () => {
    expect(
      resolveVideoEmbedSource({ url: "43598ddf-390b-4f4d-bc0f-2321ce6f0ad8" }),
    ).toEqual({
      kind: "connatix",
      mediaId: "43598ddf-390b-4f4d-bc0f-2321ce6f0ad8",
    });
  });

  it("prefers a Sanity file over a Connatix media id", () => {
    expect(
      resolveVideoEmbedSource({
        url: "43598ddf-390b-4f4d-bc0f-2321ce6f0ad8",
        fileUrl: "https://cdn.sanity.io/files/p/d/video.mp4",
      }),
    ).toEqual({
      kind: "player",
      src: "https://cdn.sanity.io/files/p/d/video.mp4",
    });
  });

  it("prefers a Sanity file over an Aniview url", () => {
    expect(
      resolveVideoEmbedSource({
        url: "https://aniview.com/video/60d5e58543972f2377389576",
        fileUrl: "https://cdn.sanity.io/files/p/d/video.mp4",
      }),
    ).toEqual({
      kind: "player",
      src: "https://cdn.sanity.io/files/p/d/video.mp4",
    });
  });

  it("resolves a YouTube url to the player kind", () => {
    expect(
      resolveVideoEmbedSource({ url: "https://vimeo.com/123456789" }),
    ).toEqual({ kind: "player", src: "https://vimeo.com/123456789" });
  });

  it("prefers the Sanity file over the url", () => {
    expect(
      resolveVideoEmbedSource({
        url: "https://cdn.jwplayer.com/players/Oth9yGTW.html",
        fileUrl: "https://cdn.sanity.io/files/p/d/video.mp4",
      }),
    ).toEqual({
      kind: "player",
      src: "https://cdn.sanity.io/files/p/d/video.mp4",
    });
  });

  it("returns undefined when neither a url nor a file is present", () => {
    expect(resolveVideoEmbedSource({})).toBeUndefined();
  });
});
