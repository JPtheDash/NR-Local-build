import { describe, expect, it } from "vitest";

import {
  isExpandableSectionLayout,
  isSectionPresentedTopic,
  mapExpandableHubCardPackage,
  mapTopicSeriesHeader,
} from "@/components/ExpandableHubPage/map-expandable-hub";
import type { TopicHubPage } from "@/components/TopicHubPage/topic-hub-page-types";

type CardPackageArticle = NonNullable<
  Parameters<typeof mapExpandableHubCardPackage>[0]
>[number];

const article = (id: string, title = `Story ${id}`): CardPackageArticle => ({
  _id: id,
  title,
  slug: `story-${id}`,
  articleType: "article",
  section: { slug: "the-corner" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: null,
  byline: null,
  topics: null,
});

describe("isExpandableSectionLayout", () => {
  it("matches only the expandable value", () => {
    expect(isExpandableSectionLayout("expandable")).toBe(true);
    expect(isExpandableSectionLayout("default")).toBe(false);
    expect(isExpandableSectionLayout(null)).toBe(false);
    expect(isExpandableSectionLayout(undefined)).toBe(false);
  });
});

describe("isSectionPresentedTopic", () => {
  it("matches only the section-expandable value", () => {
    expect(isSectionPresentedTopic("sectionExpandable")).toBe(true);
    expect(isSectionPresentedTopic("default")).toBe(false);
    expect(isSectionPresentedTopic(null)).toBe(false);
  });
});

describe("mapExpandableHubCardPackage", () => {
  it("leads with the first curated story and backfills from latest", () => {
    const result = mapExpandableHubCardPackage(
      [article("c1")],
      [article("l1"), article("l2"), article("l3")],
    );

    expect(result?.featured.title).toBe("Story c1");
    expect(result?.secondaryArticles.map((a) => a.id)).toEqual([
      "l1",
      "l2",
      "l3",
    ]);
  });

  it("dedupes latest stories already curated and caps secondaries at three", () => {
    const result = mapExpandableHubCardPackage(
      [article("c1"), article("c2")],
      [article("c1"), article("l1"), article("l2"), article("l3")],
    );

    expect(result?.featured.title).toBe("Story c1");
    expect(result?.secondaryArticles.map((a) => a.id)).toEqual([
      "c2",
      "l1",
      "l2",
    ]);
  });

  it("skips unmappable articles when choosing the featured story", () => {
    const untitled = { ...article("c1"), title: null } as CardPackageArticle;
    const result = mapExpandableHubCardPackage([untitled], [article("l1")]);

    expect(result?.featured.title).toBe("Story l1");
    expect(result?.secondaryArticles).toEqual([]);
  });

  it("returns null when nothing is mappable", () => {
    expect(mapExpandableHubCardPackage(null, null)).toBeNull();
    expect(mapExpandableHubCardPackage([], [])).toBeNull();
  });
});

describe("mapTopicSeriesHeader", () => {
  const topic = {
    _id: "topic-1",
    title: "Health & Environment",
    slug: "health-environment",
    description: "Coverage of health and the environment.",
    logo: null,
    presentation: "sectionExpandable",
    newsletter: null,
    parent: null,
    l2Topics: [],
    featuredStories: null,
    newsletterPackage: null,
  } as unknown as TopicHubPage;

  it("maps a topic to series-header props", () => {
    expect(mapTopicSeriesHeader(topic)).toEqual({
      targetType: "topic",
      targetId: "topic-1",
      title: "Health & Environment",
      description: "Coverage of health and the environment.",
    });
  });

  it("returns null without a title", () => {
    expect(mapTopicSeriesHeader({ ...topic, title: null })).toBeNull();
  });
});
