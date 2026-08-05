import { describe, expect, it } from "vitest";

import {
  featuredVideoRequiredError,
  heroImageRequiredError,
  simplecastPodcastRequiredError,
  summaryDekRequiredError,
} from "./article-field-validation";

describe("heroImageRequiredError", () => {
  it("requires an image for standard articles using the slow template", () => {
    expect(
      heroImageRequiredError(
        { articleType: "article", articleTemplate: "slow" },
        null,
      ),
    ).toBe("Image is required for the Slow template");
  });

  it("requires an image for video articles using the slow template", () => {
    expect(
      heroImageRequiredError(
        { articleType: "video", articleTemplate: "slow" },
        undefined,
      ),
    ).toBe("Image is required for the Slow template");
  });

  it("does not require an image for standard articles using the fast template", () => {
    expect(
      heroImageRequiredError(
        { articleType: "article", articleTemplate: "fast" },
        null,
      ),
    ).toBe(true);
  });

  it("does not require an image for podcast articles even with the slow template", () => {
    expect(
      heroImageRequiredError(
        { articleType: "podcast", articleTemplate: "slow" },
        null,
      ),
    ).toBe(true);
  });

  it("rejects a hero image object with alt text but no actual image", () => {
    expect(
      heroImageRequiredError(
        { articleType: "article", articleTemplate: "slow" },
        { alt: "A description with no image" },
      ),
    ).toBe("Image is required for the Slow template");
  });

  it("accepts a provided image for required article types using the slow template", () => {
    expect(
      heroImageRequiredError(
        { articleType: "article", articleTemplate: "slow" },
        { _type: "heroImage", image: { _type: "image" } },
      ),
    ).toBe(true);
  });
});

describe("summaryDekRequiredError", () => {
  it("requires a homepage dek for standard articles", () => {
    expect(summaryDekRequiredError({ articleType: "article" }, "")).toBe(
      "Homepage Dek is required",
    );
  });

  it("requires a description for media articles", () => {
    expect(summaryDekRequiredError({ articleType: "podcast" }, "")).toBe(
      "Description is required",
    );
  });

  it("accepts a provided dek for standard articles", () => {
    expect(summaryDekRequiredError({ articleType: "article" }, "A dek")).toBe(
      true,
    );
  });

  it("accepts a provided description for media articles", () => {
    expect(summaryDekRequiredError({ articleType: "podcast" }, "Notes")).toBe(
      true,
    );
  });

  it("treats an empty Portable Text array as a missing description", () => {
    expect(summaryDekRequiredError({ articleType: "video" }, [])).toBe(
      "Description is required",
    );
  });

  it("treats an empty Portable Text array as a missing homepage dek", () => {
    expect(summaryDekRequiredError({ articleType: "article" }, [])).toBe(
      "Homepage Dek is required",
    );
  });

  it("treats a Portable Text array with text as a present description", () => {
    const dek = [
      {
        _type: "block",
        _key: "b0",
        style: "normal",
        markDefs: [],
        children: [{ _type: "span", _key: "s0", text: "A summary." }],
      },
    ];
    expect(summaryDekRequiredError({ articleType: "video" }, dek)).toBe(true);
  });
});

describe("simplecastPodcastRequiredError", () => {
  it("requires simplecast podcast details for podcast articles", () => {
    expect(
      simplecastPodcastRequiredError({ articleType: "podcast" }, undefined),
    ).toBe("Simplecast podcast is required for podcast articles");
  });

  it("accepts provided simplecast podcast details", () => {
    expect(
      simplecastPodcastRequiredError(
        { articleType: "podcast" },
        {
          simplecastEpisodeId: "0ba08ef5-ed85-4103-8935-f8484ba85f22",
          simplecastMp3Url: "https://example.com/episode.mp3",
        },
      ),
    ).toBe(true);
  });

  it("does not apply to non-podcast articles", () => {
    expect(
      simplecastPodcastRequiredError({ articleType: "article" }, undefined),
    ).toBe(true);
  });
});

describe("featuredVideoRequiredError", () => {
  it("requires a video file or URL for video articles", () => {
    expect(
      featuredVideoRequiredError({ articleType: "video" }, undefined),
    ).toBe("A video file or video URL is required for video articles");
  });

  it("accepts a provided video URL", () => {
    expect(
      featuredVideoRequiredError(
        { articleType: "video" },
        { url: "https://www.youtube.com/watch?v=asENbq3s1m8" },
      ),
    ).toBe(true);
  });

  it("accepts a provided video file", () => {
    expect(
      featuredVideoRequiredError(
        { articleType: "video" },
        { file: { asset: { _ref: "file-abc123-mp4" } } },
      ),
    ).toBe(true);
  });

  it("does not apply to non-video articles", () => {
    expect(
      featuredVideoRequiredError({ articleType: "article" }, undefined),
    ).toBe(true);
  });
});
