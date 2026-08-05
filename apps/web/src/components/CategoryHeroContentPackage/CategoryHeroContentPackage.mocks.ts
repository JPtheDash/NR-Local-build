import type {
  CategoryHeroContentPackageDisplayProps,
  CategoryHeroContentPackageProps,
  CategoryHeroRailStory,
  CategoryHeroStory,
} from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";

const placeholder = (width: number, height: number) =>
  `https://placeholdit.com/${width}x${height}/dddddd/999999`;

const stuttaford = {
  _id: "author-stuttaford",
  name: "Andrew Stuttaford",
  href: "/author/andrew-stuttaford",
};

const lowry = {
  _id: "author-lowry",
  name: "Rich Lowry",
  href: "/author/rich-lowry",
};

export const imageHero: CategoryHeroStory = {
  title: "The Latest on Trump's Impact on the Judiciary",
  href: "/article/trump-impact-judiciary",
  authors: [stuttaford],
  bylineLabel: "writtenAndNarratedBy",
  media: { src: placeholder(523, 523) },
  mediaType: "image",
};

export const videoHero: CategoryHeroStory = {
  title: "The War of Data Centers",
  href: "/article/war-of-data-centers",
  authors: [stuttaford],
  bylineLabel: "by",
  media: { src: placeholder(408, 510) },
  mediaType: "video",
  duration: "11:30",
};

export const imageSecondary: CategoryHeroStory = {
  title:
    "On Spirit Airlines, the Government Protected Competition by Eliminating It",
  href: "/article/spirit-airlines-competition",
  authors: [lowry],
  bylineLabel: "by",
  media: { src: placeholder(500, 700) },
  mediaType: "image",
};

export const videoSecondary: CategoryHeroStory = {
  ...imageSecondary,
  media: { src: placeholder(300, 533) },
  mediaType: "video",
  duration: "11:30",
};

export const imageRail: CategoryHeroRailStory = {
  title: "Trump's 'Terminated' Iran War Doesn't Look It",
  href: "/article/terminated-iran-war",
  authors: [lowry],
  bylineLabel: "by",
  media: { src: placeholder(400, 300) },
  mediaType: "image",
};

export const videoRail: CategoryHeroRailStory = {
  title: "An Unsatisfactory Speech",
  href: "/article/an-unsatisfactory-speech",
  bylineLabel: "by",
  media: { src: placeholder(300, 169) },
  mediaType: "video",
  duration: "11:30",
  eyebrow: "Episode 862",
  contributors: [
    { alt: "Andrew Stuttaford", src: placeholder(32, 32) },
    { alt: "Rich Lowry", src: placeholder(32, 32) },
  ],
};

export const imagePackageArgs: CategoryHeroContentPackageProps = {
  hero: imageHero,
  secondary: imageSecondary,
  rail: imageRail,
};

export const videoPackageArgs: CategoryHeroContentPackageProps = {
  hero: videoHero,
  secondary: videoSecondary,
  rail: videoRail,
};

const spokenVideoDuration = "Video, 11 minutes 30 seconds";

export const imageDisplayPackageArgs: CategoryHeroContentPackageDisplayProps = {
  hero: { ...imageHero, bylineIntro: "Written & Narrated by" },
  secondary: { ...imageSecondary, bylineIntro: "by" },
  rail: { ...imageRail, bylineIntro: "by" },
};

export const videoDisplayPackageArgs: CategoryHeroContentPackageDisplayProps = {
  hero: {
    ...videoHero,
    bylineIntro: "by",
    videoBadgeLabel: spokenVideoDuration,
  },
  secondary: {
    ...videoSecondary,
    bylineIntro: "by",
    videoBadgeLabel: spokenVideoDuration,
  },
  rail: {
    ...videoRail,
    bylineIntro: "by",
    videoBadgeLabel: spokenVideoDuration,
  },
};
