import { describe, expect, it } from "vitest";

import type { TopicHubPage } from "@/components/TopicHubPage/topic-hub-page-types";

import { mapTopicHubHeader } from "./map-topic-hub-header";

const entry = (id: string, title: string, slug: string) => ({
  _id: id,
  title,
  slug,
  description: null,
  logo: null,
});

const l1Page = {
  ...entry("l1", "Politics & Government", "politics-government"),
  parent: null,
  l2Topics: [
    entry("l2a", "Congress", "congress"),
    entry("l2b", "White House", "white-house"),
  ],
  featuredStories: null,
  newsletterPackage: null,
} as unknown as TopicHubPage;

const l2Page = {
  ...entry("l2a", "Congress", "congress"),
  parent: {
    ...entry("l1", "Politics & Government", "politics-government"),
    l2Topics: [
      entry("l2a", "Congress", "congress"),
      entry("l2b", "White House", "white-house"),
    ],
  },
  l2Topics: [],
  featuredStories: null,
  newsletterPackage: null,
} as unknown as TopicHubPage;

describe("mapTopicHubHeader", () => {
  it("selects the L1 itself when the page is the L1", () => {
    const result = mapTopicHubHeader(l1Page);

    expect(result?.topic.title).toBe("Politics & Government");
    expect(result?.selectedId).toBe("l1");
  });

  it("builds topic hrefs under /topics", () => {
    const result = mapTopicHubHeader(l1Page);

    expect(result?.topic.href).toBe("/topics/politics-government");
    expect(result?.subTopics[0]?.href).toBe("/topics/congress");
  });

  it("lists the L1's L2 topics as the sub-navigation", () => {
    const result = mapTopicHubHeader(l1Page);

    expect(result?.subTopics.map((subTopic) => subTopic.title)).toEqual([
      "Congress",
      "White House",
    ]);
  });

  it("keeps the navigation on the L1 but selects the L2 when the page is an L2", () => {
    const result = mapTopicHubHeader(l2Page);

    expect(result?.topic.title).toBe("Politics & Government");
    expect(result?.selectedId).toBe("l2a");
  });

  it("selects an entry that is present in the navigation, so the follow target matches the marked entry", () => {
    const result = mapTopicHubHeader(l2Page);
    const selected = result?.subTopics.find(
      (subTopic) => subTopic.id === result.selectedId,
    );

    expect(selected?.title).toBe("Congress");
  });

  it("falls back to the L1 when the L2 is missing from its parent's list", () => {
    const orphan = {
      ...l2Page,
      parent: {
        ...entry("l1", "Politics & Government", "politics-government"),
        l2Topics: [entry("l2b", "White House", "white-house")],
      },
    } as unknown as TopicHubPage;

    expect(mapTopicHubHeader(orphan)?.selectedId).toBe("l1");
  });

  it("renders no sub-navigation for an L1 with no L2 topics", () => {
    const solo = { ...l1Page, l2Topics: [] } as unknown as TopicHubPage;

    expect(mapTopicHubHeader(solo)?.subTopics).toEqual([]);
  });

  it("returns null when the topic has no usable slug", () => {
    const unusable = { ...l1Page, slug: null } as unknown as TopicHubPage;

    expect(mapTopicHubHeader(unusable)).toBeNull();
  });
});
