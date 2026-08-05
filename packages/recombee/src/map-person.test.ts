import { describe, expect, it } from "vitest";

import { mapPersonToItemValues } from "./map-person";

describe("mapPersonToItemValues", () => {
  it("maps a fully populated person to item values", () => {
    const values = mapPersonToItemValues({
      _id: "person-1",
      _createdAt: "2025-11-01T08:00:00Z",
      _updatedAt: "2026-02-10T09:00:00Z",
      title: "Jane Smith",
      slug: "jane-smith",
      summaryDek: "A short bio.",
      bodyText: "The full biography.",
      imageUrl: "https://cdn.sanity.io/images/x/production/headshot.jpg",
      personRole: "Senior Editor",
    });

    expect(values).toEqual({
      cmsContentType: "person",
      title: "Jane Smith",
      url: "/authors/jane-smith",
      image: "https://cdn.sanity.io/images/x/production/headshot.jpg",
      topics: [],
      authors: [],
      bylines: "[]",
      summaryDek: "A short bio.",
      bodyText: "The full biography.",
      published: "2025-11-01T08:00:00Z",
      active: true,
      updatedAt: "2026-02-10T09:00:00Z",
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
      personRole: "Senior Editor",
    });
  });

  it("leaves url null when the person has no slug", () => {
    const values = mapPersonToItemValues({
      _id: "person-2",
      _createdAt: "2025-11-01T08:00:00Z",
      _updatedAt: "2026-02-10T09:00:00Z",
      title: null,
      slug: null,
      summaryDek: "",
      bodyText: "",
      imageUrl: null,
      personRole: null,
    });

    expect(values.url).toBeNull();
    expect(values.published).toBe("2025-11-01T08:00:00Z");
    expect(values.active).toBe(true);
  });
});
