import { describe, expect, it } from "vitest";

import { mapEventToItemValues } from "./map-event";

describe("mapEventToItemValues", () => {
  it("maps a fully populated published event to item values", () => {
    const values = mapEventToItemValues({
      _id: "event-1",
      _createdAt: "2026-03-01T08:00:00Z",
      _updatedAt: "2026-03-15T09:00:00Z",
      title: "Annual Gala",
      summaryDek: "An evening of ideas.",
      bodyText: "The full event description.",
      externalSlug: "annual-gala-2026",
      startAt: "2026-06-01",
      endAt: "2026-06-02",
      location: "New York, NY",
      venue: "The Grand Hall",
      isPublished: true,
      isPublic: true,
    });

    expect(values).toEqual({
      cmsContentType: "events",
      title: "Annual Gala",
      url: "/events/annual-gala-2026",
      image: null,
      topics: [],
      authors: [],
      bylines: "[]",
      summaryDek: "An evening of ideas.",
      bodyText: "The full event description.",
      published: "2026-06-01",
      active: true,
      updatedAt: "2026-03-15T09:00:00Z",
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
      eventStartAt: "2026-06-01",
      eventEndAt: "2026-06-02",
      location: "New York, NY",
      venue: "The Grand Hall",
      isPublic: true,
      personRole: null,
    });
  });

  it("deactivates an unpublished event and falls back for recency", () => {
    const values = mapEventToItemValues({
      _id: "event-2",
      _createdAt: "2026-03-01T08:00:00Z",
      _updatedAt: "2026-03-15T09:00:00Z",
      title: null,
      summaryDek: null,
      bodyText: null,
      externalSlug: null,
      startAt: null,
      endAt: null,
      location: null,
      venue: null,
      isPublished: null,
      isPublic: null,
    });

    expect(values.active).toBe(false);
    expect(values.url).toBeNull();
    expect(values.isPublic).toBe(false);
    expect(values.published).toBe("2026-03-01T08:00:00Z");
  });
});
