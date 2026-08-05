import type { HighDensityCardItem } from "./HighDensityContentPackage";

/** Aniview playback URL shaped like a migrated vertical video article. */
export const mockVideoUrl =
  "https://play.aniview.com/pub-1/content-1/video.mp4";

export const mockArticleThumbnail = {
  alt: "Article Image",
  height: 533,
  src: "/avatar.jpg",
  width: 300,
};

export const mockCardImage = {
  alt: "Article thumbnail",
  height: 80,
  src: mockArticleThumbnail.src,
  width: 80,
};

export const mockFeaturedImage = {
  alt: "Featured article thumbnail",
  height: 90,
  src: mockArticleThumbnail.src,
  width: 160,
};

export const mockCardTitle = "Card Title Lorem Ipsum Dolor Sit Amet";

export const mockAuthors = [
  {
    _id: "1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
];

export const createCardItems = (
  count: number,
  prefix: string,
): HighDensityCardItem[] =>
  Array.from({ length: count }, (_, index) => ({
    authors: [...mockAuthors],
    id: `${prefix}-${index}`,
    image: mockCardImage,
    link: { href: "/" },
    title: mockCardTitle,
  }));

export const createTextCardItems = (
  count: number,
  prefix: string,
): HighDensityCardItem[] =>
  Array.from({ length: count }, (_, index) => ({
    authors: [...mockAuthors],
    id: `${prefix}-${index}`,
    link: { href: "/" },
    title: mockCardTitle,
  }));

export const createFeaturedColumn = (prefix: string, itemCount: number) => ({
  type: "featured" as const,
  column: {
    featured: {
      authors: [...mockAuthors],
      id: `${prefix}-featured`,
      image: mockFeaturedImage,
      link: { href: "/" },
      title: mockCardTitle,
    },
    items: createTextCardItems(itemCount, prefix),
  },
});

export const createCardListColumn = (prefix: string, itemCount: number) => ({
  type: "cardList" as const,
  items: createCardItems(itemCount, prefix),
});

export const createMediaColumn = () => ({
  type: "media" as const,
  video: {
    articleId: "video-1",
    videoSrc: mockVideoUrl,
    orientation: "vertical" as const,
    thumbnail: mockArticleThumbnail,
    durationLabel: "11:30",
    videoTitle: "With the War in Iran, the Press Is Not the Story",
  },
});
