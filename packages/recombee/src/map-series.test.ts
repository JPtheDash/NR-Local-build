import { describe, expect, it } from "vitest";

import { mapSeriesToItemValues } from "./map-series";

describe("mapSeriesToItemValues", () => {
  it("maps a fully populated active video series to item values", () => {
    const values = mapSeriesToItemValues(
      {
        _id: "video-series-1",
        _createdAt: "2025-12-01T08:00:00Z",
        _updatedAt: "2026-01-10T09:00:00Z",
        title: "Deep Dives",
        slug: "deep-dives",
        bodyText: "A series about the big questions.",
        imageUrl: "https://cdn.sanity.io/images/x/production/cover-art.jpg",
        hosts: [
          { _id: "person-1", name: "Jane Smith", slug: "jane-smith" },
          { _id: "person-2", name: null, slug: "orphaned" },
        ],
        launchDate: "2026-01-01",
        status: "active",
        topics: ["topic-1", "topic-2"],
      },
      "videoSeries",
    );

    expect(values).toEqual({
      cmsContentType: "videoSeries",
      title: "Deep Dives",
      url: "/video-series/deep-dives",
      image: "https://cdn.sanity.io/images/x/production/cover-art.jpg",
      topics: ["topic-1", "topic-2"],
      authors: ["person-1"],
      bylines: '[{"id":"person-1","name":"Jane Smith","slug":"jane-smith"}]',
      summaryDek: null,
      bodyText: "A series about the big questions.",
      published: "2026-01-01",
      active: true,
      updatedAt: "2026-01-10T09:00:00Z",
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
      seriesStatus: "active",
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

  it("builds a podcast url and deactivates an archived series", () => {
    const values = mapSeriesToItemValues(
      {
        _id: "podcast-series-1",
        _createdAt: "2025-12-01T08:00:00Z",
        _updatedAt: "2026-01-10T09:00:00Z",
        title: "On The Record",
        slug: "on-the-record",
        bodyText: "Conversations.",
        imageUrl: null,
        hosts: null,
        launchDate: null,
        status: "archived",
        topics: null,
      },
      "podcastSeries",
    );

    expect(values.cmsContentType).toBe("podcastSeries");
    expect(values.url).toBe("/podcast-series/on-the-record");
    expect(values.seriesStatus).toBe("archived");
    expect(values.active).toBe(false);
    // No launch date, so recency falls back to the creation timestamp.
    expect(values.published).toBe("2025-12-01T08:00:00Z");
    expect(values.authors).toEqual([]);
    expect(values.bylines).toBe("[]");
  });
});
