import type { LowDensityContentPackageItem } from "@/components/LowDensityContentPackage/low-density-content-package-types";

/** CC0 sample video (Mozilla MDN interactive examples). */
export const mockVideoSrc =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export const mockArticleThumbnail = {
  alt: "Article Image",
  height: 533,
  src: "/avatar.jpg",
  width: 300,
};

export const mockAuthorAvatar = {
  alt: "Author headshot",
  height: 80,
  src: "/avatar.jpg",
  width: 80,
};

export const mockCardTitle = "Card Title Lorem Ipsum Dolor Sit Amet";

export const mockVideoTitle =
  "With the War in Iran, the Press Is Not the Story";

export const mockAuthors = [
  {
    _id: "1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
] as const;

export const createMediaItems = (
  count: number,
  prefix: string,
): LowDensityContentPackageItem[] =>
  Array.from({ length: count }, (_, index) => ({
    articleId: `${prefix}-media-${index}`,
    durationLabel: "11:30",
    id: `${prefix}-media-${index}`,
    kind: "media" as const,
    orientation: "vertical" as const,
    thumbnail: mockArticleThumbnail,
    videoSrc: mockVideoSrc,
    videoTitle: mockVideoTitle,
  }));

export const createMagazineItems = (
  count: number,
  prefix: string,
): LowDensityContentPackageItem[] =>
  Array.from({ length: count }, (_, index) => ({
    authors: [...mockAuthors],
    id: `${prefix}-magazine-${index}`,
    image: mockArticleThumbnail,
    kind: "magazine" as const,
    link: { href: "/" },
    title: mockCardTitle,
  }));

export const mixedLengthMagazineItems: LowDensityContentPackageItem[] = [
  {
    authors: [{ _id: "a1", href: "/author/rich-lowry", name: "Rich Lowry" }],
    id: "mixed-magazine-0",
    image: mockArticleThumbnail,
    kind: "magazine" as const,
    link: { href: "/" },
    title: "A Short Title",
  },
  {
    authors: [
      {
        _id: "a2",
        href: "/author/one",
        name: "Alexandra Featherington-Smythe",
      },
      { _id: "a3", href: "/author/two", name: "Bartholomew Cumberbatch III" },
      { _id: "a4", href: "/author/three", name: "Christopher Vanderbilt" },
    ],
    id: "mixed-magazine-1",
    image: mockArticleThumbnail,
    kind: "magazine" as const,
    link: { href: "/" },
    title:
      "A Much Longer Headline That Wraps Onto Several Lines to Test Card Height Consistency",
  },
  {
    authors: [],
    id: "mixed-magazine-2",
    image: mockArticleThumbnail,
    kind: "magazine" as const,
    link: { href: "/" },
    title: "No Byline on This Card",
  },
  {
    authors: [
      { _id: "a5", href: "/author/four", name: "Dan McLaughlin" },
      { _id: "a6", href: "/author/five", name: "Noah Rothman" },
    ],
    id: "mixed-magazine-3",
    image: mockArticleThumbnail,
    kind: "magazine" as const,
    link: { href: "/" },
    title: "A Medium-Length Headline Spanning Two Lines",
  },
];

export const createAuthorItems = (
  count: number,
  prefix: string,
): LowDensityContentPackageItem[] =>
  Array.from({ length: count }, (_, index) => ({
    authors: [...mockAuthors],
    id: `${prefix}-author-${index}`,
    image: mockAuthorAvatar,
    kind: "author" as const,
    link: { href: "/" },
    title: mockCardTitle,
  }));
