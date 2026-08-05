import { describe, expect, it, vi } from "vitest";

import type { ImageProps } from "@/components/Image/Image";

import { mapVideoFirstContentPackage } from "./map-video-first-content-package";

vi.mock("@/sanity/image", () => ({
  sanityImageSourceToProps: (
    source: unknown,
    box: { width: number; height: number },
    alt: string,
  ) =>
    source && alt
      ? {
          alt,
          height: box.height,
          sizes: `${box.width}px`,
          src: "https://cdn.example/headshot.jpg",
          width: box.width,
        }
      : undefined,
}));

const validHeroImage = {
  alt: "Episode thumbnail",
  image: {
    _type: "image" as const,
    asset: { _ref: "image-abc123-800x600-jpg", _type: "reference" as const },
    lqip: "data:image/webp;base64,test",
    hotspot: null,
    crop: null,
  },
};

type HeroImageFixture = typeof validHeroImage | null;

const buildImage = (
  heroImage: HeroImageFixture | undefined,
  box: { width: number; height: number },
): ImageProps | undefined =>
  heroImage?.image
    ? {
        alt: heroImage.alt ?? "",
        height: box.height,
        sizes: `${box.width}px`,
        src: `https://cdn.example/image-${box.width}x${box.height}.jpg`,
        width: box.width,
      }
    : undefined;

type MapperInput = Parameters<typeof mapVideoFirstContentPackage>[0];
type MapperBuildImage = Parameters<typeof mapVideoFirstContentPackage>[1];

const validPerson = {
  _id: "person-1",
  displayNameByline: "Jane Smith",
  firstName: "Jane",
  lastName: "Smith",
  headshot: {
    _type: "image" as const,
    asset: { _ref: "image-head-100x100-jpg", _type: "reference" as const },
  },
};

const editorsSeries = {
  _id: "series-editors",
  _type: "podcastSeries" as const,
  title: "The Editors",
  slug: "the-editors",
  coverArt: validHeroImage,
};

const capitalRecordSeries = {
  _id: "series-capital-record",
  _type: "videoSeries" as const,
  title: "Capital Record",
  slug: "capital-record",
  coverArt: validHeroImage,
};

const makePodcastEpisode = (
  id: string,
  overrides: Record<string, unknown> = {},
) => ({
  _id: id,
  title: `Episode ${id}`,
  slug: `episode-${id}`,
  articleType: "podcast" as const,
  episodeNumber: null,
  duration: "11:30",
  featuredVideo: null,
  featuredVideoOrientation: null,
  videoUrl: "https://videos.example/episode.mp4",
  audioFileUrl: null,
  heroImage: validHeroImage,
  podcastSeries: editorsSeries,
  videoSeries: null,
  presenter: null,
  guests: null,
  ...overrides,
});

const makeVideoEpisode = (
  id: string,
  overrides: Record<string, unknown> = {},
) => ({
  ...makePodcastEpisode(id),
  articleType: "video" as const,
  featuredVideo: "https://videos.example/video.mp4",
  videoUrl: null,
  podcastSeries: null,
  videoSeries: capitalRecordSeries,
  ...overrides,
});

const makeSeriesTab = (overrides: Record<string, unknown> = {}) => ({
  ...editorsSeries,
  episodes: [
    makePodcastEpisode("hero", { episodeNumber: 883 }),
    makePodcastEpisode("ep-1"),
    makePodcastEpisode("ep-2"),
  ],
  ...overrides,
});

const validPackage = {
  _key: "pkg-1",
  _type: "videoFirstContentPackage" as const,
  internalLabel: "Test",
  sectionHeader: "Explore Our Series",
  viewAllHref: "/podcasts",
  seriesTabs: [makeSeriesTab()],
  allTabHeroOverride: null,
  allTabEpisodesOverride: null,
  allEpisodes: [
    makeVideoEpisode("all-hero"),
    makePodcastEpisode("all-1"),
    makeVideoEpisode("all-2"),
  ],
};

const map = (input: unknown) =>
  mapVideoFirstContentPackage(
    input as MapperInput,
    buildImage as MapperBuildImage,
  );

describe("mapVideoFirstContentPackage", () => {
  it("maps a full package with the All tab first", () => {
    const result = map(validPackage);

    expect(result).not.toBeNull();
    expect(result?.label).toBe("Explore Our Series");
    expect(result?.viewAllHref).toBe("/podcasts");
    expect(result?.tabs).toHaveLength(2);
    expect(result?.tabs[0]?.id).toBe("all");
    expect(result?.tabs[1]?.label).toBe("The Editors");
  });

  it("builds the All tab from the most recent episode across series", () => {
    const result = map(validPackage);
    const allTab = result?.tabs[0];

    expect(allTab?.label).toBeUndefined();
    expect(allTab?.artwork).toBeUndefined();
    expect(allTab?.hero.title).toBe("Episode all-hero");
    // View all episodes goes to the hero episode's series landing page.
    expect(allTab?.viewAllEpisodesHref).toBe("/videos/capital-record");
    expect(allTab?.hero.artwork?.src).toContain("80x80");
    expect(allTab?.episodes.map((episode) => episode.id)).toEqual([
      "all-1",
      "all-2",
    ]);
  });

  it("uses the latest series episode as the tab hero and links to the series page", () => {
    const result = map(validPackage);
    const seriesTab = result?.tabs[1];

    expect(seriesTab?.hero.title).toBe("Episode hero");
    expect(seriesTab?.hero.episodeNumber).toBe(883);
    expect(seriesTab?.hero.eyebrow).toBe("The Editors");
    expect(seriesTab?.hero.thumbnail.src).toContain("1280x720");
    expect(seriesTab?.artwork?.src).toContain("80x80");
    expect(seriesTab?.viewAllEpisodesHref).toBe("/podcasts/the-editors");
    expect(seriesTab?.episodes).toHaveLength(2);
    expect(seriesTab?.episodes[0]).toMatchObject({
      id: "ep-1",
      href: "/podcasts/the-editors/episode-ep-1",
      eyebrow: "The Editors",
      mediaType: "audio",
      durationLabel: "11:30",
    });
  });

  it("resolves playback sources per article type", () => {
    const withSources = {
      ...validPackage,
      seriesTabs: [],
      allEpisodes: [
        makeVideoEpisode("video"),
        makePodcastEpisode("podcast-video"),
        makePodcastEpisode("podcast-audio", {
          videoUrl: null,
          audioFileUrl: "https://cdn.example/audio.mp3",
        }),
      ],
    };

    const result = map(withSources);
    const allTab = result?.tabs[0];

    expect(allTab?.hero.videoSrc).toBe("https://videos.example/video.mp4");
    expect(allTab?.hero.mediaType).toBe("video");
    expect(allTab?.episodes[0]?.videoSrc).toBe(
      "https://videos.example/episode.mp4",
    );
    expect(allTab?.episodes[0]?.mediaType).toBe("audio");
    expect(allTab?.episodes[1]?.videoSrc).toBe("https://cdn.example/audio.mp3");
  });

  it("carries the featured video orientation, defaulting to horizontal", () => {
    const withOrientations = {
      ...validPackage,
      seriesTabs: [],
      allEpisodes: [
        makeVideoEpisode("vertical-hero", {
          featuredVideoOrientation: "vertical",
        }),
        makeVideoEpisode("no-orientation"),
        makePodcastEpisode("podcast"),
      ],
    };

    const result = map(withOrientations);
    const allTab = result?.tabs[0];

    expect(allTab?.hero.orientation).toBe("vertical");
    expect(allTab?.episodes[0]?.orientation).toBe("horizontal");
    expect(allTab?.episodes[1]?.orientation).toBe("horizontal");
  });

  it("maps presenter and guests to avatars, deduped with headshots required", () => {
    const withPeople = {
      ...validPackage,
      seriesTabs: [],
      allEpisodes: [
        makeVideoEpisode("hero"),
        makeVideoEpisode("ep", {
          presenter: validPerson,
          guests: [
            validPerson,
            { ...validPerson, _id: "person-2", headshot: null },
          ],
        }),
      ],
    };

    const result = map(withPeople);

    expect(result?.tabs[0]?.episodes[0]?.avatars).toEqual([
      { alt: "Jane Smith", src: "https://cdn.example/headshot.jpg" },
    ]);
  });

  it("features the override episode as the All tab hero", () => {
    const withOverride = {
      ...validPackage,
      allTabHeroOverride: makePodcastEpisode("override", {
        episodeNumber: 900,
      }),
    };

    const result = map(withOverride);
    const allTab = result?.tabs[0];

    expect(allTab?.hero.title).toBe("Episode override");
    expect(allTab?.hero.episodeNumber).toBe(900);
    // View all episodes follows the override's series.
    expect(allTab?.viewAllEpisodesHref).toBe("/podcasts/the-editors");
    expect(allTab?.episodes.map((episode) => episode.id)).toEqual([
      "all-hero",
      "all-1",
      "all-2",
    ]);
  });

  it("dedupes the override from the fetched All tab episodes", () => {
    const overrideEpisode = makeVideoEpisode("all-hero");
    const withDuplicateOverride = {
      ...validPackage,
      allTabHeroOverride: overrideEpisode,
    };

    const result = map(withDuplicateOverride);
    const allTab = result?.tabs[0];

    expect(allTab?.hero.title).toBe("Episode all-hero");
    expect(allTab?.episodes.map((episode) => episode.id)).toEqual([
      "all-1",
      "all-2",
    ]);
  });

  it("replaces the All tab episode row with the episodes override", () => {
    const withEpisodesOverride = {
      ...validPackage,
      allTabEpisodesOverride: [
        makePodcastEpisode("picked-1"),
        makeVideoEpisode("picked-2"),
      ],
    };

    const result = map(withEpisodesOverride);
    const allTab = result?.tabs[0];

    // Hero stays derived; the row is exactly the editor's picks.
    expect(allTab?.hero.title).toBe("Episode all-hero");
    expect(allTab?.episodes.map((episode) => episode.id)).toEqual([
      "picked-1",
      "picked-2",
    ]);
  });

  it("dedupes the hero from the overridden episode row", () => {
    const withBothOverrides = {
      ...validPackage,
      allTabHeroOverride: makePodcastEpisode("picked-1"),
      allTabEpisodesOverride: [
        makePodcastEpisode("picked-1"),
        makeVideoEpisode("picked-2"),
      ],
    };

    const result = map(withBothOverrides);
    const allTab = result?.tabs[0];

    expect(allTab?.hero.title).toBe("Episode picked-1");
    expect(allTab?.episodes.map((episode) => episode.id)).toEqual(["picked-2"]);
  });

  it("keeps episodes without a duration and omits their badge label", () => {
    const withMissingDuration = {
      ...validPackage,
      seriesTabs: [
        makeSeriesTab({
          episodes: [
            makePodcastEpisode("hero", { duration: null }),
            makePodcastEpisode("no-duration", { duration: null }),
          ],
        }),
      ],
      allEpisodes: [],
    };

    const result = map(withMissingDuration);
    const seriesTab = result?.tabs[0];

    expect(seriesTab?.hero.durationLabel).toBeUndefined();
    expect(seriesTab?.episodes[0]?.id).toBe("no-duration");
    expect(seriesTab?.episodes[0]?.durationLabel).toBeUndefined();
  });

  it("drops episodes missing a playback source", () => {
    const withBroken = {
      ...validPackage,
      seriesTabs: [
        makeSeriesTab({
          episodes: [
            makePodcastEpisode("hero"),
            makePodcastEpisode("no-source", {
              videoUrl: null,
              audioFileUrl: null,
            }),
            makePodcastEpisode("ok"),
          ],
        }),
      ],
      allEpisodes: [],
    };

    const result = map(withBroken);

    expect(result?.tabs[0]?.episodes.map((episode) => episode.id)).toEqual([
      "ok",
    ]);
  });

  it("drops a series tab when its latest episode cannot be mapped", () => {
    const withBrokenHero = {
      ...validPackage,
      seriesTabs: [
        makeSeriesTab({
          episodes: [
            makePodcastEpisode("hero", {
              videoUrl: null,
              audioFileUrl: null,
            }),
          ],
        }),
      ],
      allEpisodes: [],
    };

    expect(map(withBrokenHero)).toBeNull();
  });

  it("omits the All tab when there are no episodes", () => {
    const result = map({ ...validPackage, allEpisodes: [] });

    expect(result?.tabs.map((tab) => tab.id)).toEqual([editorsSeries._id]);
  });

  it("returns null when the section header is missing", () => {
    expect(map({ ...validPackage, sectionHeader: null })).toBeNull();
    expect(map({ ...validPackage, sectionHeader: "  " })).toBeNull();
  });

  it("returns null when no tabs survive mapping", () => {
    expect(
      map({ ...validPackage, seriesTabs: null, allEpisodes: null }),
    ).toBeNull();
  });

  it("omits viewAllHref when empty", () => {
    const result = map({ ...validPackage, viewAllHref: null });

    expect(result?.viewAllHref).toBeUndefined();
  });
});
