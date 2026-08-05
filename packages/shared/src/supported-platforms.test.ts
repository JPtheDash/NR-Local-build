import { describe, expect, it } from "vitest";

import {
  formatPlatformList,
  isSupportedPodcastUrl,
  isSupportedVideoUrl,
  isUrlOnSupportedPlatforms,
  resolveSupportedPlatform,
  SUPPORTED_PODCAST_PLATFORMS,
  SUPPORTED_VIDEO_PLATFORMS,
  supportedPlatformsDescription,
  supportedPlatformUrlPlaceholder,
  unsupportedPlatformUrlMessage,
  validateSupportedPlatformUrl,
} from "./supported-platforms";

describe("formatPlatformList", () => {
  it("formats a single platform", () => {
    expect(formatPlatformList(SUPPORTED_PODCAST_PLATFORMS)).toBe("Simplecast");
  });

  it("formats two platforms with and", () => {
    expect(formatPlatformList(SUPPORTED_VIDEO_PLATFORMS)).toBe(
      "YouTube, Vimeo, Aniview, JW Player, and Connatix",
    );
  });
});

describe("supportedPlatformsDescription", () => {
  it("uses singular copy for one platform", () => {
    expect(supportedPlatformsDescription(SUPPORTED_PODCAST_PLATFORMS)).toBe(
      "Supported platform: Simplecast",
    );
  });

  it("uses plural copy for multiple platforms", () => {
    expect(supportedPlatformsDescription(SUPPORTED_VIDEO_PLATFORMS)).toBe(
      "Supported platforms: YouTube, Vimeo, Aniview, JW Player, and Connatix",
    );
  });
});

describe("unsupportedPlatformUrlMessage", () => {
  it("derives validation copy from platform names", () => {
    expect(unsupportedPlatformUrlMessage(SUPPORTED_VIDEO_PLATFORMS)).toBe(
      "Enter a valid YouTube, Vimeo, Aniview, JW Player, and Connatix URL",
    );
  });
});

describe("supportedPlatformUrlPlaceholder", () => {
  it("derives placeholder copy from platform names", () => {
    expect(supportedPlatformUrlPlaceholder(SUPPORTED_VIDEO_PLATFORMS)).toBe(
      "Add a YouTube, Vimeo, Aniview, JW Player, and Connatix URL",
    );
  });
});

describe("resolveSupportedPlatform", () => {
  it("returns the matching platform definition", () => {
    expect(
      resolveSupportedPlatform(
        "https://www.youtube.com/watch?v=asENbq3s1m8",
        SUPPORTED_VIDEO_PLATFORMS,
      ),
    ).toMatchObject({ id: "youtube", name: "YouTube" });
  });

  it("returns undefined for unsupported URLs", () => {
    expect(
      resolveSupportedPlatform(
        "https://example.com/video",
        SUPPORTED_VIDEO_PLATFORMS,
      ),
    ).toBeUndefined();
  });
});

describe("validateSupportedPlatformUrl", () => {
  it("accepts empty values", () => {
    expect(
      validateSupportedPlatformUrl(undefined, SUPPORTED_VIDEO_PLATFORMS),
    ).toBe(true);
  });

  it("returns a message for unsupported URLs", () => {
    expect(
      validateSupportedPlatformUrl(
        "https://example.com",
        SUPPORTED_VIDEO_PLATFORMS,
      ),
    ).toBe(
      "Enter a valid YouTube, Vimeo, Aniview, JW Player, and Connatix URL",
    );
  });
});

describe("isSupportedVideoUrl", () => {
  it("accepts youtube.com watch URLs", () => {
    expect(
      isSupportedVideoUrl("https://www.youtube.com/watch?v=asENbq3s1m8"),
    ).toBe(true);
  });

  it("accepts youtu.be URLs", () => {
    expect(isSupportedVideoUrl("https://youtu.be/asENbq3s1m8")).toBe(true);
  });

  it("accepts m.youtube.com URLs", () => {
    expect(
      isSupportedVideoUrl("https://m.youtube.com/watch?v=asENbq3s1m8"),
    ).toBe(true);
  });

  it("rejects lookalike domains", () => {
    expect(isSupportedVideoUrl("https://evilyoutu.be/watch?v=1")).toBe(false);
  });

  it("accepts aniview.com URLs", () => {
    expect(
      isSupportedVideoUrl("https://player.aniview.com/script/player.html"),
    ).toBe(true);
  });

  it("rejects simplecast URLs", () => {
    expect(
      isSupportedVideoUrl("https://national-review.simplecast.com/episodes/1"),
    ).toBe(false);
  });

  it("accepts cdn.jwplayer.com URLs", () => {
    expect(
      isSupportedVideoUrl("https://cdn.jwplayer.com/players/Oth9yGTW.html"),
    ).toBe(true);
  });

  it("accepts content.jwplatform.com URLs", () => {
    expect(
      isSupportedVideoUrl(
        "https://content.jwplatform.com/players/Oth9yGTW.html",
      ),
    ).toBe(true);
  });

  it("accepts vid.connatix.com URLs", () => {
    expect(
      isSupportedVideoUrl(
        "https://vid.connatix.com/43598ddf-390b-4f4d-bc0f-2321ce6f0ad8/mmid-85a2770e-aa3a-c7ca-05bb-40461136970a/1080_h264.mp4",
      ),
    ).toBe(true);
  });

  it("rejects non-http URLs", () => {
    // eslint-disable-next-line sonarjs/no-clear-text-protocols -- fixture verifying ftp:// is rejected
    expect(isSupportedVideoUrl("ftp://youtube.com/watch?v=1")).toBe(false);
  });

  it("rejects invalid URLs", () => {
    expect(isSupportedVideoUrl("not-a-url")).toBe(false);
  });
});

describe("isSupportedPodcastUrl", () => {
  it("accepts simplecast.com URLs", () => {
    expect(
      isSupportedPodcastUrl(
        "https://national-review.simplecast.com/episodes/example",
      ),
    ).toBe(true);
  });

  it("accepts www.simplecast.com URLs", () => {
    expect(
      isSupportedPodcastUrl("https://www.simplecast.com/shows/example"),
    ).toBe(true);
  });

  it("rejects youtube URLs", () => {
    expect(
      isSupportedPodcastUrl("https://www.youtube.com/watch?v=asENbq3s1m8"),
    ).toBe(false);
  });

  it("rejects non-http URLs", () => {
    // eslint-disable-next-line sonarjs/no-clear-text-protocols -- fixture verifying ftp:// is rejected
    expect(isSupportedPodcastUrl("ftp://simplecast.com/show")).toBe(false);
  });

  it("rejects invalid URLs", () => {
    expect(isSupportedPodcastUrl("not-a-url")).toBe(false);
  });
});

describe("isUrlOnSupportedPlatforms", () => {
  it("checks against the provided platform group", () => {
    expect(
      isUrlOnSupportedPlatforms(
        "https://national-review.simplecast.com/episodes/example",
        SUPPORTED_PODCAST_PLATFORMS,
      ),
    ).toBe(true);
  });
});
