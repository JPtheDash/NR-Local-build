import { describe, expect, it } from "vitest";

import { mapMagazineIssueToItemValues } from "./map-magazine-issue";

describe("mapMagazineIssueToItemValues", () => {
  it("maps a fully populated magazine issue to item values", () => {
    const values = mapMagazineIssueToItemValues({
      _id: "magazine-issue-may",
      _createdAt: "2026-04-01T08:00:00Z",
      _updatedAt: "2026-04-15T09:00:00Z",
      title: "May 2026",
      coverDate: "2026-05-01",
      volume: 12,
      issueNumber: 3,
      summaryDek: "The future of everything.",
      imageUrl: "https://cdn.sanity.io/images/x/production/cover.jpg",
      featuredArticleIds: ["article-1", "article-2"],
    });

    expect(values).toEqual({
      cmsContentType: "magazineIssue",
      title: "May 2026",
      url: null,
      image: "https://cdn.sanity.io/images/x/production/cover.jpg",
      topics: [],
      authors: [],
      bylines: "[]",
      summaryDek: "The future of everything.",
      bodyText: null,
      published: "2026-05-01",
      active: true,
      updatedAt: "2026-04-15T09:00:00Z",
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
      volume: 12,
      issueNumber: 3,
      featuredArticleIds: ["article-1", "article-2"],
      eventStartAt: null,
      eventEndAt: null,
      location: null,
      venue: null,
      isPublic: null,
      personRole: null,
    });
  });

  it("falls back to the creation time when there is no cover date", () => {
    const values = mapMagazineIssueToItemValues({
      _id: "magazine-issue-blank",
      _createdAt: "2026-04-01T08:00:00Z",
      _updatedAt: "2026-04-15T09:00:00Z",
      title: null,
      coverDate: null,
      volume: null,
      issueNumber: null,
      summaryDek: null,
      imageUrl: null,
      featuredArticleIds: null,
    });

    expect(values.published).toBe("2026-04-01T08:00:00Z");
    expect(values.featuredArticleIds).toEqual([]);
    expect(values.active).toBe(true);
  });
});
