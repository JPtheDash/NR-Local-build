import { deriveDocumentId } from "@nr/wordpress-to-sanity/transform";
import type {
  WpExtractItem,
  WpHtmlCustomBlockNode,
} from "@nr/wordpress-to-sanity/transform";
import { describe, expect, it, vi } from "vitest";

import {
  legacySectionDocumentId,
  legacyTopicDocumentId,
  sectionDocumentId,
  topicDocumentId,
} from "@/utils/taxonomy-mapping/taxonomy-mapping";

import {
  articleSection,
  articleTags,
  articleTopics,
  blockquoteToPullQuote,
  blockquoteToSocialEmbed,
  featuredVideoEmbed,
  jwPlayerVideoUrl,
  slideshowImageBlocks,
  transform,
} from "./article.transform";

// These modules resolve live Sanity lookups at import time; stub them out so
// importing article.transform.ts doesn't require real Sanity credentials.
vi.mock("@/utils/access-level/access-level", () => ({
  accessLevelIdForPremium: () => undefined,
}));

// `createSanityImportImage` reaches into the migration client's configured
// WordPress uploads base URL, which isn't set up in this unit-test process;
// stub it with a deterministic import reference so tests don't need one.
vi.mock("@nr/wordpress-to-sanity/transform", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("@nr/wordpress-to-sanity/transform")
  >()),
  createSanityImportImage: (relativePath: string) => ({
    _type: "image" as const,
    _sanityAsset: `image@${relativePath}` as const,
  }),
}));

const postItem = (overrides: Partial<WpExtractItem> = {}): WpExtractItem => ({
  post: {},
  ...overrides,
});

const taxonomyRow = (
  taxonomy: string,
  name: string,
  slug: string,
  termId = 1,
) => ({ taxonomy, name, slug, term_id: termId });

const blockquoteNode = (
  overrides: Partial<WpHtmlCustomBlockNode> = {},
): WpHtmlCustomBlockNode => ({
  tag: "blockquote",
  attribs: {},
  links: [],
  text: "",
  key: "test-key",
  ...overrides,
});

// `derivePortableTextKey` (used by `articleTopics`) requires its scope id to
// itself be a valid UUID, exactly like the real per-article `documentId`.
const TEST_DOCUMENT_ID = deriveDocumentId(
  "national-review.article",
  "test-article",
);

describe("jwPlayerVideoUrl", () => {
  it("builds a JW default embed URL from the bare media id", () => {
    expect(
      jwPlayerVideoUrl(postItem({ meta: { _jw_video_id: "Oth9yGTW" } })),
    ).toBe("https://cdn.jwplayer.com/players/Oth9yGTW.html");
  });

  it("returns undefined when no JW media id is present", () => {
    expect(jwPlayerVideoUrl(postItem({ meta: {} }))).toBeUndefined();
  });
});

describe("featuredVideoEmbed", () => {
  it("prefers a JW Player id over an Aniview URL", () => {
    expect(
      featuredVideoEmbed(
        postItem({
          meta: { _jw_video_id: "Oth9yGTW" },
          projection: {
            video: { aniviewVideoUrl: "https://play.aniview.com/x.mp4" },
          },
        }),
      ),
    ).toEqual({
      _type: "videoEmbed",
      url: "https://cdn.jwplayer.com/players/Oth9yGTW.html",
      orientation: "horizontal",
    });
  });

  it("falls back to a supported Aniview URL when no JW id is present", () => {
    expect(
      featuredVideoEmbed(
        postItem({
          meta: {},
          projection: {
            video: { aniviewVideoUrl: "https://play.aniview.com/x.mp4" },
          },
        }),
      ),
    ).toEqual({
      _type: "videoEmbed",
      url: "https://play.aniview.com/x.mp4",
      orientation: "horizontal",
    });
  });

  it("returns undefined when neither a JW id nor a supported Aniview URL is present", () => {
    expect(featuredVideoEmbed(postItem({ meta: {} }))).toBeUndefined();
  });

  it("returns undefined for an unsupported Aniview value", () => {
    expect(
      featuredVideoEmbed(
        postItem({
          meta: {},
          projection: { video: { aniviewVideoUrl: "987938" } },
        }),
      ),
    ).toBeUndefined();
  });
});

describe("articleSection", () => {
  it("maps a renamed legacy section to the new section", () => {
    const section = articleSection(
      postItem({ taxonomy: [taxonomyRow("section", "Video", "video")] }),
      "article",
    );
    expect(section).toEqual({
      _type: "reference",
      _ref: sectionDocumentId("Videos"),
    });
  });

  it("falls back to the section matching the article's type for a deprecated legacy section", () => {
    const section = articleSection(
      postItem({ taxonomy: [taxonomyRow("section", "CIA", "cia")] }),
      "article",
    );
    expect(section).toEqual({
      _type: "reference",
      _ref: sectionDocumentId("Articles"),
    });
  });

  it("falls back to the Videos section for a deprecated legacy section on a video", () => {
    const section = articleSection(
      postItem({ taxonomy: [taxonomyRow("section", "CIA", "cia")] }),
      "video",
    );
    expect(section).toEqual({
      _type: "reference",
      _ref: sectionDocumentId("Videos"),
    });
  });

  it("creates a passthrough reference for a section absent from the mapping doc", () => {
    const section = articleSection(
      postItem({
        taxonomy: [taxonomyRow("section", "Not A Real Section", "nope")],
      }),
      "article",
    );
    expect(section).toEqual({
      _type: "reference",
      _ref: legacySectionDocumentId("nope"),
    });
  });

  it("falls back to the section matching the article's type when no section taxonomy is present at all", () => {
    const section = articleSection(postItem({ taxonomy: [] }), "podcast");
    expect(section).toEqual({
      _type: "reference",
      _ref: sectionDocumentId("Podcasts"),
    });
  });
});

describe("articleTopics", () => {
  it("maps a legacy category to its new topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("category", "White House", "white-house")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("White House"),
    ]);
  });

  it("resolves a freeform tag to its topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("post_tag", "Filibuster", "filibuster")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Congress"),
    ]);
  });

  it("dedupes when two legacy categories map to the same new topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [
          taxonomyRow("category", "Economy & Business", "economy-business"),
          taxonomyRow("category", "The Economy", "the-economy"),
        ],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Capital Matters"),
    ]);
  });

  it("creates a passthrough topic reference for a category absent from the mapping doc", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [
          taxonomyRow("category", "Not A Real Category", "not-a-real-category"),
        ],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      legacyTopicDocumentId("not-a-real-category"),
    ]);
  });

  it("falls back to the article-type topic for a deprecated category with no fallback topic given", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("category", "International", "international")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Articles"),
    ]);
  });

  it("contributes the CSV's fallback topic for a deprecated category", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("category", "World", "world")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Foreign Affairs & National Security"),
    ]);
  });

  it("falls back to the article-type topic for a category the doc maps to a section with no fallback topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [
          taxonomyRow("category", "Sponsored Content", "sponsored-content"),
        ],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Articles"),
    ]);
  });

  it("contributes the CSV's fallback topic for a category the doc maps to a section", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [
          taxonomyRow(
            "category",
            "Forgotten Fact Checks",
            "forgotten-fact-checks",
          ),
        ],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Legacy Media"),
    ]);
  });

  it("contributes the CSV's fallback topic for Cartoons, a category the doc maps to a section", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("category", "Cartoons", "cartoons")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Politics & Government"),
    ]);
  });

  it("contributes the CSV's fallback topic for a News & Events article with no other topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("category", "News & Events", "news-events")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Articles"),
    ]);
  });

  it("drops the News & Events fallback topic in favor of a tag-derived topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [
          taxonomyRow("category", "News & Events", "news-events"),
          taxonomyRow("post_tag", "Filibuster", "filibuster"),
        ],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Congress"),
    ]);
  });

  it("contributes the National Review fallback topic for an NR Insider article with no other topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("category", "NR Insider", "nr-insider")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("National Review"),
    ]);
  });

  it("drops the National Review fallback topic in favor of a tag-derived topic", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [
          taxonomyRow("category", "NR Insider", "nr-insider"),
          taxonomyRow("post_tag", "Filibuster", "filibuster"),
        ],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Congress"),
    ]);
  });

  it("resolves a legacy section term to a topic intentionally listed as both", () => {
    const topics = articleTopics(
      postItem({
        taxonomy: [taxonomyRow("section", "Video", "video")],
      }),
      TEST_DOCUMENT_ID,
      "article",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Videos"),
    ]);
  });

  it("falls back to the Podcasts topic for a podcast with no mapped topics", () => {
    const topics = articleTopics(
      postItem({ taxonomy: [] }),
      TEST_DOCUMENT_ID,
      "podcast",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Podcasts"),
    ]);
  });

  it("falls back to the Videos topic for a video with no mapped topics", () => {
    const topics = articleTopics(
      postItem({ taxonomy: [] }),
      TEST_DOCUMENT_ID,
      "video",
    );
    expect(topics.map((topic) => topic._ref)).toEqual([
      topicDocumentId("Videos"),
    ]);
  });
});

describe("blockquoteToPullQuote", () => {
  it("builds a pull quote block from a pullquote-classed blockquote, with no attribution", () => {
    const block = blockquoteToPullQuote(
      blockquoteNode({
        attribs: { class: "pullquote" },
        text: "Whatever happens to us, we cannot, in good conscience, ask the help of Providence.",
      }),
    );
    expect(block).toEqual({
      _type: "pullQuote",
      _key: "test-key",
      quote:
        "Whatever happens to us, we cannot, in good conscience, ask the help of Providence.",
    });
  });

  it("returns null for a blockquote with no class", () => {
    expect(
      blockquoteToPullQuote(blockquoteNode({ text: "Just a quote." })),
    ).toBeNull();
  });

  it("returns null for a social-embed-classed blockquote", () => {
    expect(
      blockquoteToPullQuote(
        blockquoteNode({
          attribs: { class: "twitter-tweet" },
          text: "A tweet.",
        }),
      ),
    ).toBeNull();
  });
});

describe("blockquoteToSocialEmbed", () => {
  it("still resolves a social-embed-classed blockquote to a socialEmbed block", () => {
    const block = blockquoteToSocialEmbed(
      blockquoteNode({
        attribs: { class: "twitter-tweet" },
        links: ["https://twitter.com/user/status/123"],
      }),
    );
    expect(block).toEqual({
      _type: "socialEmbed",
      _key: "test-key",
      url: "https://twitter.com/user/status/123",
    });
  });
});

describe("slideshowImageBlocks", () => {
  it("returns an inlineImage block per slide, including its caption", () => {
    const blocks = slideshowImageBlocks(
      postItem({
        post: { post_type: "slideshow" },
        projection: {
          slides: [
            {
              caption: "A photo caption",
              image: { meta: { _wp_attached_file: "2020/01/photo.jpg" } },
            },
          ],
        },
      }),
      TEST_DOCUMENT_ID,
    );
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({
      _type: "inlineImage",
      caption: "A photo caption",
    });
  });

  it("returns an empty array for a non-slideshow post type", () => {
    expect(
      slideshowImageBlocks(
        postItem({
          post: { post_type: "post" },
          projection: { slides: [{ image: {} }] },
        }),
        TEST_DOCUMENT_ID,
      ),
    ).toEqual([]);
  });
});

describe("articleTags", () => {
  it("builds a label/value tag entry from a post_tag term", () => {
    const tags = articleTags(
      postItem({
        taxonomy: [taxonomyRow("post_tag", "Barack Obama", "barack-obama")],
      }),
    );
    expect(tags).toEqual([
      {
        _type: "tag",
        _key: "barack-obama",
        label: "Barack Obama",
        value: "barack-obama",
      },
    ]);
  });

  it("returns undefined when there are no post_tag terms", () => {
    expect(
      articleTags(
        postItem({
          taxonomy: [taxonomyRow("category", "White House", "white-house")],
        }),
      ),
    ).toBeUndefined();
  });
});

describe("transform articleTemplate", () => {
  it("defaults a standard article with no Magazine Issue to the Fast template", () => {
    const document = transform(
      postItem({
        post: {
          post_title: "A Standard Article",
          post_name: "a-standard-article",
        },
      }),
    );
    expect(document?.articleTemplate).toBe("fast");
    expect(document?.heroStyle).toBeUndefined();
  });

  it("maps a standard article with a related Magazine Issue to the Slow template", () => {
    const document = transform(
      postItem({
        post: { post_title: "A Slow Article", post_name: "a-slow-article" },
        metaReferences: {
          magazineIssue: { post: { post_name: "2026-08-issue" } },
        },
      }),
    );
    expect(document?.articleTemplate).toBe("slow");
    expect(document?.heroStyle).toBe("slow");
    expect(document?.magazineIssue).toMatchObject({ _type: "reference" });
  });

  it("keeps the Fast template for non-standard article types even with a related Magazine Issue", () => {
    const document = transform(
      postItem({
        post: {
          post_title: "A Video Article",
          post_name: "a-video-article",
          post_type: "video",
        },
        metaReferences: {
          magazineIssue: { post: { post_name: "2026-08-issue" } },
        },
      }),
    );
    expect(document?.articleTemplate).toBe("fast");
    expect(document?.heroStyle).toBeUndefined();
  });
});
