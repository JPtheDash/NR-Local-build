import { describe, expect, it } from "vitest";

import type { TopicHubStory } from "@/components/TopicHubPage/topic-hub-page-types";

import { mapTopicHeroPackage } from "./map-topic-hero-package";

const story = (id: string, title: string): TopicHubStory =>
  ({
    _id: id,
    title,
    slug: `${id}-slug`,
    articleType: "article",
    section: { slug: "news" },
    podcastSeries: null,
    summaryDek: null,
    mobileSummaryDek: null,
    heroImage: null,
    byline: null,
    topics: null,
  }) as unknown as TopicHubStory;

const latestFour = [
  story("a", "Newest"),
  story("b", "Second"),
  story("c", "Third"),
  story("d", "Fourth"),
];

describe("mapTopicHeroPackage", () => {
  it("fills all three slots from the latest stories when nothing is curated", () => {
    const result = mapTopicHeroPackage(null, latestFour);

    expect(result?.hero.title).toBe("Newest");
    expect(result?.secondary.title).toBe("Second");
    expect(result?.rail.title).toBe("Third");
  });

  it("treats an empty curated list the same as no curation", () => {
    const result = mapTopicHeroPackage([], latestFour);

    expect(result?.hero.title).toBe("Newest");
  });

  it("leads with a single curated story and fills the rest from the pool", () => {
    const result = mapTopicHeroPackage([story("z", "Picked")], latestFour);

    expect(result?.hero.title).toBe("Picked");
    expect(result?.secondary.title).toBe("Newest");
    expect(result?.rail.title).toBe("Second");
  });

  it("leads with two curated stories in the editor's order", () => {
    const result = mapTopicHeroPackage(
      [story("y", "First pick"), story("z", "Second pick")],
      latestFour,
    );

    expect(result?.hero.title).toBe("First pick");
    expect(result?.secondary.title).toBe("Second pick");
    expect(result?.rail.title).toBe("Newest");
  });

  it("uses no pool stories when three are curated", () => {
    const result = mapTopicHeroPackage(
      [story("x", "One"), story("y", "Two"), story("z", "Three")],
      latestFour,
    );

    expect(result?.hero.title).toBe("One");
    expect(result?.secondary.title).toBe("Two");
    expect(result?.rail.title).toBe("Three");
  });

  it("does not repeat a curated story that also appears in the pool", () => {
    const result = mapTopicHeroPackage([story("b", "Second")], latestFour);

    expect(result?.hero.title).toBe("Second");
    expect(result?.secondary.title).toBe("Newest");
    expect(result?.rail.title).toBe("Third");
  });

  it("ignores curated stories beyond the third", () => {
    const result = mapTopicHeroPackage(
      [
        story("w", "One"),
        story("x", "Two"),
        story("y", "Three"),
        story("z", "Four"),
      ],
      latestFour,
    );

    expect(result?.rail.title).toBe("Three");
  });

  it("returns null when fewer than three stories are available in total", () => {
    expect(
      mapTopicHeroPackage(null, [story("a", "Only"), story("b", "Two")]),
    ).toBeNull();
  });

  it("returns null when there are no stories at all", () => {
    expect(mapTopicHeroPackage(null, [])).toBeNull();
  });

  it("carries the rail's topic through as its eyebrow", () => {
    const railSource = {
      ...story("c", "Third"),
      topics: [{ title: "Foreign Affairs" }],
    } as unknown as TopicHubStory;

    const result = mapTopicHeroPackage(null, [
      story("a", "Newest"),
      story("b", "Second"),
      railSource,
    ]);

    expect(result?.rail.eyebrow).toBe("Foreign Affairs");
  });
});
