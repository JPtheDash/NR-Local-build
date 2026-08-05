import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";

const mockAuthorNames = [
  "Caroline Downey",
  "Charles C. W. Cooke",
  "Rebeccah Heinrichs",
  "Dan McLaughlin",
  "Andrew C. McCarthy",
  "Rich Lowry",
];

const mockPodcasts = [
  { label: "Locked In", link: { href: "/podcasts/locked-in" } },
  {
    label: "The Charles C. W. Cooke Podcast",
    link: { href: "/podcasts/charles-c-w-cooke" },
  },
  undefined,
];

const mockArticleThumbnail = {
  alt: "Article thumbnail",
  height: 80,
  src: "/avatar.jpg",
  width: 80,
};

export const mockArticles = [
  {
    id: "democrats-bury-the-me-too-movement",
    title: "Democrats Bury the Me Too Movement",
    link: { href: "/article/democrats-bury-the-me-too-movement" },
    image: mockArticleThumbnail,
  },
  {
    id: "james-talarico-texas",
    title: "Does James Talarico Realize He's Running to Represent Texas?",
    link: { href: "/article/james-talarico-texas" },
    image: mockArticleThumbnail,
  },
  {
    id: "mangione-fans-press-pass",
    title: "Deranged Luigi Mangione Fans Exploit Mamdani's Press-Pass Laxity",
    link: { href: "/article/mangione-fans-press-pass" },
    image: mockArticleThumbnail,
  },
];

export const createAuthors = (
  count: number,
  offset = 0,
): AuthorContentPackageAuthor[] =>
  Array.from({ length: count }, (_, index) => {
    const authorIndex = offset + index;
    const name = mockAuthorNames[authorIndex % mockAuthorNames.length] ?? "";

    return {
      articles: mockArticles,
      id: `author-${authorIndex}`,
      image: { src: "/avatar.jpg", alt: name },
      link: { href: `/author/author-${authorIndex}` },
      name,
      podcast: mockPodcasts[authorIndex % mockPodcasts.length],
    };
  });
