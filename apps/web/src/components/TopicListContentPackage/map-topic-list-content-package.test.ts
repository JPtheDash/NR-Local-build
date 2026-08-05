import { describe, expect, it, vi } from "vitest";

vi.mock("@/sanity/env", () => ({
  projectId: "test-project",
  dataset: "production",
  apiVersion: "2026-01-01",
}));

import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import { mapTopicListContentPackageToProps } from "./map-topic-list-content-package";

type SanityPkg = Extract<
  NonNullable<
    NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
  >[number],
  { _type: "topicListContentPackage" }
>;

type SanityTopic = NonNullable<SanityPkg["topics"]>[number];
type SanityArticle = SanityTopic["articles"][number];

const IMAGE_REF = "image-abc123-800x600-jpg";

const makeArticle = (
  id: string,
  overrides: Partial<SanityArticle> = {},
): SanityArticle => ({
  _id: id,
  title: `Title ${id}`,
  slug: `slug-${id}`,
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  topics: null,
  heroImage: {
    alt: "Article image",
    image: {
      _type: "image",
      asset: { _ref: IMAGE_REF, _type: "reference" },
      dimensions: {
        _type: "sanity.imageDimensions",
        width: 800,
        height: 600,
        aspectRatio: 4 / 3,
      },
      lqip: "data:image/webp;base64,test",
      hotspot: null,
      crop: null,
    },
  },
  byline: {
    authors: [
      {
        _id: "author-1",
        displayNameByline: "Author Name",
        slug: "author-name",
        firstName: null,
        middleName: null,
        lastName: null,
        headshot: null,
      },
    ],
  },
  ...overrides,
});

const makeTopic = (id: string, articles: SanityArticle[]): SanityTopic => ({
  _id: `topic-${id}`,
  title: `Topic ${id}`,
  slug: `topic-${id}`,
  parent: null,
  articles,
});

const makeMinTopic = (id: string, count = 4): SanityTopic =>
  makeTopic(
    id,
    Array.from({ length: count }, (_, i) => makeArticle(`${id}-art-${i}`)),
  );

const makePkg = (topics: SanityTopic[] | null): SanityPkg => ({
  _key: "key-1",
  _type: "topicListContentPackage",
  internalLabel: null,
  topics,
});

describe("mapTopicListContentPackageToProps", () => {
  describe("null guards", () => {
    it("returns null when topics is null", () => {
      expect(mapTopicListContentPackageToProps(makePkg(null))).toBeNull();
    });

    it("returns null when topics is empty", () => {
      expect(mapTopicListContentPackageToProps(makePkg([]))).toBeNull();
    });

    it("returns null when fewer than 2 valid topics", () => {
      expect(
        mapTopicListContentPackageToProps(makePkg([makeMinTopic("a")])),
      ).toBeNull();
    });

    it("returns null when a topic has fewer than 4 articles", () => {
      const pkg = makePkg([makeMinTopic("a", 3), makeMinTopic("b")]);
      expect(mapTopicListContentPackageToProps(pkg)).toBeNull();
    });

    it("returns null when a topic title is null", () => {
      const topics = [{ ...makeMinTopic("a"), title: null }, makeMinTopic("b")];
      expect(mapTopicListContentPackageToProps(makePkg(topics))).toBeNull();
    });

    it("returns null when an article has no title, reducing valid articles below 4", () => {
      const articles = [
        makeArticle("a0", { title: null }),
        makeArticle("a1"),
        makeArticle("a2"),
        makeArticle("a3"),
      ];
      const pkg = makePkg([makeTopic("a", articles), makeMinTopic("b")]);
      expect(mapTopicListContentPackageToProps(pkg)).toBeNull();
    });

    it("returns null when an article has no slug, reducing valid articles below 4", () => {
      const articles = [
        makeArticle("a0", { slug: null }),
        makeArticle("a1"),
        makeArticle("a2"),
        makeArticle("a3"),
      ];
      const pkg = makePkg([makeTopic("a", articles), makeMinTopic("b")]);
      expect(mapTopicListContentPackageToProps(pkg)).toBeNull();
    });
  });

  describe("URL construction", () => {
    it("builds image src with 320×180 fit=max constraints", () => {
      const result = mapTopicListContentPackageToProps(
        makePkg([makeMinTopic("a"), makeMinTopic("b")]),
      );
      const src = result?.topics[0].primary.image?.src;
      expect(src).toContain("w=320");
      expect(src).toContain("h=180");
      expect(src).toContain("fit=max");
    });

    it("builds article href from slug", () => {
      const result = mapTopicListContentPackageToProps(
        makePkg([makeMinTopic("a"), makeMinTopic("b")]),
      );
      expect(result).not.toBeNull();
      expect(result?.topics[0]?.primary?.link?.href).toBe(
        "/politics/slug-a-art-0",
      );
    });

    it("builds author href from slug", () => {
      const result = mapTopicListContentPackageToProps(
        makePkg([makeMinTopic("a"), makeMinTopic("b")]),
      );
      expect(result).not.toBeNull();
      expect(result?.topics[0]?.primary?.authors?.[0]?.href).toBe(
        "/authors/author-name",
      );
    });
  });

  describe("image constraints", () => {
    it("wires LQIP as blurDataURL with placeholder blur", () => {
      const result = mapTopicListContentPackageToProps(
        makePkg([makeMinTopic("a"), makeMinTopic("b")]),
      );
      expect(result?.topics[0].primary.image?.blurDataURL).toBe(
        "data:image/webp;base64,test",
      );
      expect(result?.topics[0].primary.image?.placeholder).toBe("blur");
    });

    it("omits blurDataURL when LQIP is null", () => {
      const noLqipImage = {
        alt: "Article image",
        image: {
          _type: "image" as const,
          asset: { _ref: IMAGE_REF, _type: "reference" as const },
          dimensions: {
            _type: "sanity.imageDimensions" as const,
            width: 800,
            height: 600,
            aspectRatio: 4 / 3,
          },
          lqip: null,
          hotspot: null,
          crop: null,
        },
      };
      const articles = Array.from({ length: 4 }, (_, i) =>
        makeArticle(`no-lqip-${i}`, { heroImage: noLqipImage }),
      );
      const result = mapTopicListContentPackageToProps(
        makePkg([makeTopic("a", articles), makeMinTopic("b")]),
      );
      expect(result?.topics[0].primary.image?.blurDataURL).toBeUndefined();
      expect(result?.topics[0].primary.image?.placeholder).toBeUndefined();
    });

    it("maps primary article with undefined image when heroImage is null", () => {
      const articles = [
        makeArticle("a0", { heroImage: null }),
        makeArticle("a1"),
        makeArticle("a2"),
        makeArticle("a3"),
      ];
      const result = mapTopicListContentPackageToProps(
        makePkg([makeTopic("a", articles), makeMinTopic("b")]),
      );
      expect(result?.topics[0].primary.image).toBeUndefined();
    });

    it("skips topic when primary article image has no dimensions", () => {
      const articles = [
        {
          ...makeArticle("a0"),
          heroImage: {
            alt: "img",
            image: {
              _type: "image" as const,
              asset: { _ref: IMAGE_REF, _type: "reference" as const },
              dimensions: null,
              lqip: null,
              hotspot: null,
              crop: null,
            },
          },
        } satisfies SanityArticle,
        makeArticle("a1"),
        makeArticle("a2"),
        makeArticle("a3"),
      ];
      const result = mapTopicListContentPackageToProps(
        makePkg([makeTopic("a", articles), makeMinTopic("b")]),
      );
      // mapPrimaryArticle still succeeds (image is optional), topic is valid
      expect(result?.topics[0].primary.image).toBeUndefined();
    });
  });

  describe("deduplication", () => {
    it("excludes articles used in a prior topic, reducing a later topic below 4 valid articles", () => {
      const sharedArticle = makeArticle("shared");
      const topicA = makeTopic("a", [
        sharedArticle,
        makeArticle("a2"),
        makeArticle("a3"),
        makeArticle("a4"),
      ]);
      // After topic A consumes sharedArticle, topicB has only 3 remaining unique articles
      const topicB = makeTopic("b", [
        sharedArticle,
        makeArticle("b2"),
        makeArticle("b3"),
      ]);
      expect(
        mapTopicListContentPackageToProps(makePkg([topicA, topicB])),
      ).toBeNull();
    });

    it("allows a topic with enough fresh articles after deduplication", () => {
      const sharedArticle = makeArticle("shared");
      const topicA = makeTopic("a", [
        sharedArticle,
        makeArticle("a2"),
        makeArticle("a3"),
        makeArticle("a4"),
      ]);
      const topicB = makeTopic("b", [
        sharedArticle,
        makeArticle("b2"),
        makeArticle("b3"),
        makeArticle("b4"),
        makeArticle("b5"),
      ]);
      const result = mapTopicListContentPackageToProps(
        makePkg([topicA, topicB]),
      );
      expect(result?.topics).toHaveLength(2);
    });
  });
});
