import { describe, expect, it } from "vitest";

import { mapTaxonomyToItemValues } from "./map-taxonomy";

describe("mapTaxonomyToItemValues", () => {
  it("maps a topic to item values", () => {
    const values = mapTaxonomyToItemValues(
      {
        _id: "topic-politics",
        _createdAt: "2025-09-01T08:00:00Z",
        _updatedAt: "2026-01-05T09:00:00Z",
        title: "Politics",
        slug: "politics",
        bodyText: "Coverage of politics.",
        hideOnFrontend: null,
      },
      "topic",
    );

    expect(values).toEqual({
      cmsContentType: "topic",
      title: "Politics",
      url: "/topics/politics",
      image: null,
      topics: [],
      authors: [],
      bylines: "[]",
      summaryDek: null,
      bodyText: "Coverage of politics.",
      published: "2025-09-01T08:00:00Z",
      active: true,
      updatedAt: "2026-01-05T09:00:00Z",
      articleType: null,
      sectionId: null,
      tags: [],
      readingTime: null,
      extendedDek: null,
      mobileSummaryDek: null,
      whyThisMatters: null,
      accessLevelId: null,
      isPaidContent: null,
      isThinkpiece: null,
      isArchival: null,
      showDonationCta: null,
      breakingUntil: null,
      noIndex: null,
      magazineIssueOrder: null,
      magazineStartPage: null,
      magazineIssueId: null,
      magazineSectionId: null,
      duration: null,
      guests: [],
      transcript: null,
      presenterId: null,
      episodeNumber: null,
      podcastSeriesId: null,
      videoSeriesId: null,
      audioUrl: null,
      featuredPodcastUrl: null,
      featuredVideoUrl: null,
      mediaVideoUrl: null,
      seriesStatus: null,
      volume: null,
      issueNumber: null,
      featuredArticleIds: [],
      eventStartAt: null,
      eventEndAt: null,
      location: null,
      venue: null,
      isPublic: null,
      personRole: null,
    });
  });

  it("builds a flat topic url even when a parent is present", () => {
    const values = mapTaxonomyToItemValues(
      {
        _id: "topic-election-2024",
        _createdAt: "2025-09-01T08:00:00Z",
        _updatedAt: "2026-01-05T09:00:00Z",
        title: "Election 2024",
        slug: "election-2024",
        bodyText: "Coverage of the 2024 election.",
        hideOnFrontend: null,
        parent: {
          _id: "topic-politics",
          title: "Politics",
          slug: "politics",
        },
      },
      "topic",
    );

    expect(values.url).toBe("/topics/election-2024");
  });

  it("builds a section url and falls back to creation time for recency", () => {
    const values = mapTaxonomyToItemValues(
      {
        _id: "section-news",
        _createdAt: "2025-09-01T08:00:00Z",
        _updatedAt: "2026-01-05T09:00:00Z",
        title: "News",
        slug: "news",
        bodyText: null,
        hideOnFrontend: null,
      },
      "section",
    );

    expect(values.cmsContentType).toBe("section");
    expect(values.url).toBe("/news");
    expect(values.bodyText).toBeNull();
    expect(values.published).toBe("2025-09-01T08:00:00Z");
    expect(values.active).toBe(true);
  });

  it("marks a hidden topic inactive", () => {
    const values = mapTaxonomyToItemValues(
      {
        _id: "topic-hidden",
        _createdAt: "2025-09-01T08:00:00Z",
        _updatedAt: "2026-01-05T09:00:00Z",
        title: "Hidden Topic",
        slug: "hidden-topic",
        bodyText: null,
        hideOnFrontend: true,
      },
      "topic",
    );

    expect(values.active).toBe(false);
  });

  it("marks a hidden section inactive", () => {
    const values = mapTaxonomyToItemValues(
      {
        _id: "section-hidden",
        _createdAt: "2025-09-01T08:00:00Z",
        _updatedAt: "2026-01-05T09:00:00Z",
        title: "Hidden Section",
        slug: "hidden-section",
        bodyText: null,
        hideOnFrontend: true,
      },
      "section",
    );

    expect(values.active).toBe(false);
  });
});
