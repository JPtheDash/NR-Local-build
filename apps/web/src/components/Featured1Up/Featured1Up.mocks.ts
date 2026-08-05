import type { Featured1UpProps } from "@/components/Featured1Up/featured-1-up-types";
import type { BylineAuthor } from "@/components/ui/byline/byline";

export const mockAuthors = [
  {
    _id: "author-1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
] as const satisfies readonly BylineAuthor[];

export const mockFeatured1UpEyebrow = "Science & Tech";

export const mockFeatured1UpTitle =
  "Congress Had Plenty of Opportunities to Stop the Iran Strikes";

export const mockFeatured1UpImage = {
  alt: "Featured article image",
  height: 604,
  src: "/featured-hero.png",
  width: 604,
};

export const mockRelatedStoryImage = {
  alt: "Related story thumbnail",
  height: 80,
  src: "/featured-hero.png",
  width: 80,
};

export const mockRelatedStories = [
  {
    authors: [...mockAuthors],
    image: mockRelatedStoryImage,
    link: { href: "/articles/related-1" },
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
  {
    authors: [...mockAuthors],
    image: mockRelatedStoryImage,
    link: { href: "/articles/related-2" },
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
  {
    authors: [...mockAuthors],
    image: mockRelatedStoryImage,
    link: { href: "/articles/related-3" },
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
  {
    authors: [...mockAuthors],
    image: mockRelatedStoryImage,
    link: { href: "/articles/related-4" },
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
] as const satisfies NonNullable<Featured1UpProps["relatedStories"]>;

export const mockFeatured1UpAvatar = {
  alt: "First Last Name",
  firstName: "First",
  lastName: "Last",
  src: "/featured-hero.png",
};

export const mockFeatured1UpPackage = {
  featured: {
    authors: [...mockAuthors],
    avatar: mockFeatured1UpAvatar,
    eyebrow: mockFeatured1UpEyebrow,
    image: mockFeatured1UpImage,
    link: { href: "/articles/featured" },
    title: mockFeatured1UpTitle,
    videoDuration: "1:23",
  },
  relatedStories: mockRelatedStories,
  topSpacing: true,
} satisfies Featured1UpProps;
