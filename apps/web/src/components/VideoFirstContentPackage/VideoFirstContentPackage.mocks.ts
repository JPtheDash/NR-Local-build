import type {
  VideoFirstEpisode,
  VideoFirstHeroEpisode,
  VideoFirstSeriesTab,
} from "./video-first-content-package-types";

/** CC0 sample video (Mozilla MDN interactive examples). */
export const mockVideoSrc =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export const mockHeroThumbnail = {
  alt: "Episode video still",
  height: 720,
  src: "/avatar.jpg",
  width: 1280,
};

export const mockArtwork = {
  alt: "Series artwork",
  height: 80,
  src: "/avatar.jpg",
  width: 80,
};

export const mockEpisodeThumbnail = {
  alt: "Episode thumbnail",
  height: 185,
  src: "/avatar.jpg",
  width: 247,
};

export const mockAvatars = [
  { alt: "First Host", src: "/avatar.jpg" },
  { alt: "Second Host", src: "/avatar.jpg" },
];

export const mockHero: VideoFirstHeroEpisode = {
  artwork: mockArtwork,
  id: "hero-episode",
  durationLabel: "1:03:40",
  episodeNumber: 883,
  eyebrow: "The Editors",
  href: "/article/do-we-have-a-deal",
  mediaType: "audio",
  orientation: "horizontal",
  thumbnail: mockHeroThumbnail,
  title: "Do We Have a Deal?",
  videoSrc: mockVideoSrc,
};

export const mockEpisodes: VideoFirstEpisode[] = [
  {
    durationLabel: "11:30",
    eyebrow: "Capital Record",
    href: "/podcasts/capital-record/concentration-of-power",
    id: "capital-record-concentration-of-power",
    mediaType: "video",
    orientation: "horizontal",
    thumbnail: mockEpisodeThumbnail,
    title: "Concentration of Power and Elon Musk’s Trillion-Dollar Net Worth",
    videoSrc: mockVideoSrc,
  },
  {
    avatars: mockAvatars,
    durationLabel: "11:30",
    eyebrow: "The McCarthy Report",
    href: "/podcasts/the-mccarthy-report/the-nonexistent-cease-fire",
    id: "mccarthy-report-nonexistent-cease-fire",
    mediaType: "audio",
    orientation: "horizontal",
    thumbnail: mockEpisodeThumbnail,
    title: "The Nonexistent Cease-Fire",
    videoSrc: mockVideoSrc,
  },
  {
    durationLabel: "11:30",
    eyebrow: "Politics & Policy",
    href: "/podcasts/politics-policy/spencer-pratt",
    id: "politics-policy-spencer-pratt",
    mediaType: "video",
    orientation: "horizontal",
    thumbnail: mockEpisodeThumbnail,
    title: "Spencer Pratt Will Run Against Karen Bass",
    videoSrc: mockVideoSrc,
  },
  {
    durationLabel: "1:23",
    eyebrow: "Politics & Policy",
    href: "/podcasts/politics-policy/trump-shocked",
    id: "politics-policy-trump-shocked",
    mediaType: "audio",
    orientation: "horizontal",
    thumbnail: mockEpisodeThumbnail,
    title: "Trump is Shocked by Putin’s Actions",
    videoSrc: mockVideoSrc,
  },
];

export const createSeriesTab = (
  id: string,
  label: string,
  overrides?: Partial<VideoFirstSeriesTab>,
): VideoFirstSeriesTab => ({
  artwork: mockArtwork,
  episodes: mockEpisodes,
  hero: {
    ...mockHero,
    eyebrow: label,
    title: `Latest from ${label}`,
  },
  id,
  label,
  viewAllEpisodesHref: `/podcasts/${id}`,
  ...overrides,
});

export const mockTabs: VideoFirstSeriesTab[] = [
  {
    artwork: undefined,
    episodes: mockEpisodes,
    hero: mockHero,
    id: "all",
    viewAllEpisodesHref: "/podcasts/the-editors",
  },
  createSeriesTab("the-editors", "The Editors"),
  createSeriesTab("charles-c-w-cooke", "Charles C.W. Cooke"),
  createSeriesTab("the-mccarthy-report", "The McCarthy Report"),
  createSeriesTab("capital-record", "Capital Record"),
  createSeriesTab("political-beats", "Political Beats"),
  createSeriesTab("locked-in", "Locked In With Caroline Downey", {
    artwork: undefined,
  }),
];
