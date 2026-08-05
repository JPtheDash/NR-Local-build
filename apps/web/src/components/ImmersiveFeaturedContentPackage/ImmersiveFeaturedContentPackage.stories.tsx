import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ImmersiveFeaturedContentPackage } from "@/components/ImmersiveFeaturedContentPackage/ImmersiveFeaturedContentPackage";

const storyPlaceholderImage = (
  width: number,
  height: number,
  alt: string,
  fill?: boolean,
) => ({
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  alt,
  ...(fill ? {} : { width, height }),
});

const backgroundImage = {
  ...storyPlaceholderImage(1920, 1080, "", true),
  sizes: "100vw",
} as const;

const coverImage = {
  ...storyPlaceholderImage(240, 240, "War of the Lawyers magazine cover"),
  sizes: "(min-width: 1440px) 240px, 240px",
} as const;

const magazineCoverImage = {
  ...storyPlaceholderImage(180, 240, "National Review magazine cover"),
  sizes: "(min-width: 1440px) 180px, 240px",
} as const;

const sampleAuthors = [
  {
    _id: "1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
] as const;

const figmaDek =
  "Lorem ipsum dolor sit amet consectetur. Porttitor sollicitudin enim justo amet. Facilisis sed consequat nulla maecenas felis. Tellus mauris facilisi placerat aliquam ut aliquet.";

const singleArticle = [
  {
    title: "War of the Lawyers",
    link: { href: "/articles/war-of-the-lawyers" },
    image: coverImage,
    authors: sampleAuthors,
    coverShape: "square" as const,
  },
] as const;

const portraitArticle = [
  {
    title: "War of the Lawyers",
    link: { href: "/articles/war-of-the-lawyers" },
    image: magazineCoverImage,
    authors: sampleAuthors,
    coverShape: "portrait" as const,
  },
] as const;

const carouselArticles = [
  {
    title: "War of the Lawyers",
    link: { href: "/articles/war-of-the-lawyers" },
    image: coverImage,
    authors: sampleAuthors,
    coverShape: "square" as const,
  },
  {
    title: "War of the Lawyers",
    link: { href: "/articles/war-of-the-lawyers-2" },
    image: magazineCoverImage,
    authors: sampleAuthors,
    coverShape: "square" as const,
  },
  {
    title: "War of the Lawyers",
    link: { href: "/articles/war-of-the-lawyers-3" },
    image: coverImage,
    authors: sampleAuthors,
    coverShape: "square" as const,
  },
  {
    title: "War of the Lawyers",
    link: { href: "/articles/war-of-the-lawyers-4" },
    image: coverImage,
    authors: sampleAuthors,
    coverShape: "square" as const,
  },
] as const;

const meta = {
  title: "Blocks/Immersive Featured Content Package",
  component: ImmersiveFeaturedContentPackage,
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    sectionLabel: { control: "text" },
    title: { control: "text" },
    dek: { control: "text" },
    backgroundImage: { control: false },
    articles: { control: false },
    className: { control: "text" },
  },
  args: {
    sectionLabel: "Recommended For You",
    title: "Space Exploration",
    dek: figmaDek,
    backgroundImage,
    articles: carouselArticles,
  },
} satisfies Meta<typeof ImmersiveFeaturedContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Carousel: Story = {};

export const Default: Story = {
  args: {
    articles: singleArticle,
  },
};

export const PortraitCover: Story = {
  args: {
    articles: portraitArticle,
  },
};
