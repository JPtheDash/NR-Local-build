import { describe, expect, it, vi } from "vitest";

const mockUrlBuilder = {
  width: vi.fn().mockReturnThis(),
  height: vi.fn().mockReturnThis(),
  fit: vi.fn().mockReturnThis(),
  url: vi
    .fn()
    .mockReturnValue(
      "https://cdn.sanity.io/images/test/production/image-ref.jpg",
    ),
};

vi.mock("@/sanity/image", () => ({
  urlFor: () => mockUrlBuilder,
  sanityImageToProps: () => ({
    alt: "An article image",
    src: "https://cdn.sanity.io/images/test/production/image-ref.jpg",
    width: 80,
    height: 80,
  }),
}));

import type { ARTICLE_CONTENT_PACKAGES_QUERY_RESULT } from "@nr/sanity/types";

import {
  getTopicIds,
  resolveArticleContentPackages,
} from "@/sanity/map-article-content-packages";

const validImage = {
  asset: { _ref: "image-ref", _type: "reference" as const },
  _type: "image" as const,
  hotspot: null,
  crop: null,
  dimensions: {
    _type: "sanity.imageDimensions" as const,
    width: 1600,
    height: 900,
    aspectRatio: 16 / 9,
  },
  lqip: null,
};

const validHeroImage = { alt: "An article image", image: validImage };

const validAuthor = {
  _id: "author-1",
  displayNameByline: "Jane Smith",
  slug: "jane-smith",
  firstName: "Jane",
  middleName: null,
  lastName: "Smith",
  headshot: null,
};

type CandidateArticle =
  ARTICLE_CONTENT_PACKAGES_QUERY_RESULT["relatedByTopic"][number];
type TopicGroup = ARTICLE_CONTENT_PACKAGES_QUERY_RESULT["topicGroups"][number];

const makeArticle = (
  id: string,
  overrides: Partial<CandidateArticle> = {},
): CandidateArticle => ({
  _id: id,
  title: `Article ${id}`,
  slug: `article-${id}`,
  articleType: "article",
  section: { slug: "news" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: validHeroImage,
  byline: { authors: [validAuthor] },
  topics: [],
  ...overrides,
});

const makeArticles = (ids: string[]) => ids.map((id) => makeArticle(id));

const makeTopicGroup = (
  id: string,
  title: string,
  articles: CandidateArticle[],
): TopicGroup => ({
  _id: id,
  title,
  slug: `topic-${id}`,
  parent: null,
  articles,
});

const emptyData: ARTICLE_CONTENT_PACKAGES_QUERY_RESULT = {
  relatedByTopic: [],
  relatedByTag: [],
  relatedBySection: [],
  topicGroups: [],
  latestVideo: null,
};

const validVideo: NonNullable<
  ARTICLE_CONTENT_PACKAGES_QUERY_RESULT["latestVideo"]
> = {
  ...makeArticle("video-1", { title: "A great video" }),
  duration: "3:45",
  featuredVideo: {
    url: "https://example.com/video.mp4",
    fileUrl: null,
    orientation: "vertical",
  },
};

const headings = {
  highDensityLabel: "Related Articles",
  standardCardLabel: "More on the Topic",
  stickyAdLabel: "Must Reads",
};

describe("resolveArticleContentPackages", () => {
  it("omits every package when there are no candidate articles", () => {
    const result = resolveArticleContentPackages(emptyData, headings);

    expect(result).toEqual({
      highDensity: null,
      standardCard: null,
      stickyAd: null,
      topicList: null,
    });
  });

  it("cascades Topics -> Tags -> Section across packages in that priority order", () => {
    const topicIds = Array.from({ length: 16 }, (_, i) => `topic-${i + 1}`);
    const tagIds = Array.from({ length: 9 }, (_, i) => `tag-${i + 1}`);
    const sectionIds = Array.from({ length: 10 }, (_, i) => `section-${i + 1}`);

    const result = resolveArticleContentPackages(
      {
        ...emptyData,
        relatedByTopic: makeArticles(topicIds),
        relatedByTag: makeArticles(tagIds),
        relatedBySection: makeArticles(sectionIds),
      },
      headings,
    );

    // High Density gets the first 16 (all topic matches).
    const column1 = result.highDensity?.columns[0];
    expect(column1?.type).toBe("cardList");
    expect(column1?.type === "cardList" ? column1.items[0]?.id : null).toBe(
      "topic-1",
    );

    // No video was supplied, so column 2 falls back to a cardList.
    const column2 = result.highDensity?.columns[1];
    expect(column2?.type).toBe("cardList");
    expect(column2?.type === "cardList" ? column2.items[0]?.id : null).toBe(
      "topic-5",
    );

    expect(result.highDensity?.columns[2]).toMatchObject({
      type: "featured",
      column: { featured: { id: "topic-9" } },
    });

    // Standard Card gets the next 5 — topic pool is exhausted, so it falls to tags.
    expect(result.standardCard?.featured).toMatchObject({
      title: "Article tag-1",
    });
    expect(result.standardCard?.secondaryArticles.map((a) => a.id)).toEqual([
      "tag-2",
      "tag-3",
      "tag-4",
      "tag-5",
    ]);

    // Sticky Ad gets the next 5 — spills from the remaining tags into section matches.
    expect(result.stickyAd?.items.map((i) => i.id)).toEqual([
      "tag-6",
      "tag-7",
      "tag-8",
      "tag-9",
      "section-1",
    ]);
  });

  it("uses the site's latest video for High Density's media column when one is available", () => {
    const topicIds = Array.from({ length: 16 }, (_, i) => `topic-${i + 1}`);

    const result = resolveArticleContentPackages(
      {
        ...emptyData,
        relatedByTopic: makeArticles(topicIds),
        latestVideo: validVideo,
      },
      headings,
    );

    expect(result.highDensity?.columns[1]).toMatchObject({
      type: "media",
      video: { videoSrc: "https://example.com/video.mp4" },
    });
  });

  it("dedupes an article that appears in both the topic and tag match lists", () => {
    const sharedIds = Array.from({ length: 10 }, (_, i) => `shared-${i + 1}`);
    const tagOnlyIds = Array.from({ length: 10 }, (_, i) => `tag-${i + 1}`);

    const result = resolveArticleContentPackages(
      {
        ...emptyData,
        relatedByTopic: makeArticles(sharedIds),
        // The same 10 articles are matched by tag too (should not double-count),
        // followed by 10 tag-only articles.
        relatedByTag: makeArticles([...sharedIds, ...tagOnlyIds]),
      },
      headings,
    );

    // If dedup failed, columns[3] (indices 12-15 of the High Density slice)
    // would still be shared-13..shared-16, which don't exist.
    const lastColumn = result.highDensity?.columns[3];
    expect(lastColumn?.type).toBe("cardList");
    expect(
      lastColumn?.type === "cardList"
        ? lastColumn.items.map((item) => item.id)
        : null,
    ).toEqual(["tag-3", "tag-4", "tag-5", "tag-6"]);
  });

  it("omits Standard Card's secondary articles gracefully when only a featured article is available", () => {
    const highDensityIds = Array.from({ length: 16 }, (_, i) => `hd-${i + 1}`);

    const result = resolveArticleContentPackages(
      {
        ...emptyData,
        relatedByTopic: makeArticles([...highDensityIds, "featured-only"]),
      },
      headings,
    );

    expect(result.standardCard?.featured).toMatchObject({
      title: "Article featured-only",
    });
    expect(result.standardCard?.secondaryArticles).toEqual([]);
  });

  it("omits Sticky Ad when no articles are left over for it", () => {
    const reservedIds = Array.from(
      { length: 21 },
      (_, i) => `reserved-${i + 1}`,
    );

    const result = resolveArticleContentPackages(
      { ...emptyData, relatedByTopic: makeArticles(reservedIds) },
      headings,
    );

    expect(result.highDensity).toBeDefined();
    expect(result.standardCard).toBeDefined();
    expect(result.stickyAd).toBeNull();
  });

  it("omits Topic List when fewer than two topics have enough fresh articles", () => {
    const result = resolveArticleContentPackages(
      {
        ...emptyData,
        topicGroups: [
          makeTopicGroup("g1", "Topic A", makeArticles(["a1", "a2", "a3"])),
          makeTopicGroup(
            "g2",
            "Topic B",
            makeArticles(["b1", "b2", "b3", "b4"]),
          ),
        ],
      },
      headings,
    );

    expect(result.topicList).toBeNull();
  });

  it("excludes articles already used by High Density, Standard Card, and Sticky Ad from Topic List", () => {
    const reservedIds = Array.from(
      { length: 26 },
      (_, i) => `reserved-${i + 1}`,
    );

    const result = resolveArticleContentPackages(
      {
        ...emptyData,
        relatedByTopic: makeArticles(reservedIds),
        topicGroups: [
          // All but one of this group's articles are already reserved, so it
          // drops below the 4-fresh-article minimum and is excluded.
          makeTopicGroup(
            "g1",
            "Topic A",
            makeArticles([
              "reserved-1",
              "reserved-2",
              "reserved-3",
              "reserved-4",
              "fresh-1",
            ]),
          ),
          makeTopicGroup(
            "g2",
            "Topic B",
            makeArticles(["fresh-2", "fresh-3", "fresh-4", "fresh-5"]),
          ),
          makeTopicGroup(
            "g3",
            "Topic C",
            makeArticles(["fresh-6", "fresh-7", "fresh-8", "fresh-9"]),
          ),
        ],
      },
      headings,
    );

    expect(result.topicList?.topics.map((topic) => topic.title)).toEqual([
      "Topic B",
      "Topic C",
    ]);
  });

  it("omits High Density entirely when no heading is given", () => {
    const topicIds = Array.from({ length: 16 }, (_, i) => `topic-${i + 1}`);

    const result = resolveArticleContentPackages(
      { ...emptyData, relatedByTopic: makeArticles(topicIds) },
      { ...headings, highDensityLabel: undefined },
    );

    expect(result.highDensity).toBeNull();
  });

  it("starts Standard Card at the beginning of the pool when High Density is omitted", () => {
    const ids = Array.from({ length: 5 }, (_, i) => `topic-${i + 1}`);

    const result = resolveArticleContentPackages(
      { ...emptyData, relatedByTopic: makeArticles(ids) },
      { ...headings, highDensityLabel: undefined },
    );

    expect(result.highDensity).toBeNull();
    expect(result.standardCard?.featured).toMatchObject({
      title: "Article topic-1",
    });
  });
});

const topicRef = (id: string, slug: string | null) => ({
  _id: id,
  title: null,
  slug,
  parentSlug: null,
});

describe("getTopicIds", () => {
  it("drops generic topics when a specific topic is also present", () => {
    const ids = getTopicIds({
      _id: "article-1",
      topics: [
        topicRef("articles-id", "articles"),
        topicRef("national-review-id", "national-review"),
        topicRef("trade-tariffs-id", "trade-tariffs"),
      ],
      tags: [],
      section: null,
    });

    expect(ids).toEqual(["trade-tariffs-id"]);
  });

  it("keeps generic topics when no other topic is present", () => {
    const ids = getTopicIds({
      _id: "article-1",
      topics: [topicRef("articles-id", "articles")],
      tags: [],
      section: null,
    });

    expect(ids).toEqual(["articles-id"]);
  });

  it("keeps a topic with no slug rather than treating it as generic", () => {
    const ids = getTopicIds({
      _id: "article-1",
      topics: [
        topicRef("articles-id", "articles"),
        topicRef("no-slug-id", null),
      ],
      tags: [],
      section: null,
    });

    expect(ids).toEqual(["no-slug-id"]);
  });

  it("returns an empty array when the article has no topics", () => {
    const ids = getTopicIds({
      _id: "article-1",
      topics: null,
      tags: [],
      section: null,
    });

    expect(ids).toEqual([]);
  });
});
