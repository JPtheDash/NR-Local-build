import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import { Card } from "./Card";

/**
 * Figma component frame widths for Storybook preview only.
 * Card is w-full; these constrain the canvas to match design review layouts.
 */
const cardStoryFrameWidth = {
  imageMd: "max-w-[286px]",
  imageSm: "max-w-[261px]",
  magazineCover: "max-w-[286px]",
  imageWithComments: "max-w-[266px]",
  videoMd: "max-w-[414px]",
  videoSm: "max-w-[260px]",
  videoXs: "max-w-[266px]",
  authorMd: "max-w-[261px]",
  authorSm: "max-w-[266px]",
} as const;

type CardStoryProps = ComponentProps<typeof Card>;

const renderCardInFrame = (frameWidth: string) => (args: CardStoryProps) => (
  <div className={frameWidth}>
    <Card {...args} />
  </div>
);

const meta = {
  title: "Base Components/Card",
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          "Article card for image, video, author, and magazine cover layouts in multiple sizes and orientations. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["md", "sm", "xs"] },
    variant: {
      control: "select",
      options: ["image", "video", "author", "magazineCover"],
    },
    title: { control: "text" },
    titleAs: { control: "select", options: ["h2", "p"] },
    actionLabel: { control: "text" },
    description: { control: "text" },
    authors: { control: false },
    comments: { control: "text" },
    videoDuration: { control: "text" },
    reverse: { control: "boolean" },
    imageAspectRatio: {
      control: "select",
      options: [undefined, "video", "3/4", "square"],
    },
    className: { control: "text" },
    image: { control: false },
    link: { control: false },
  },
  args: {
    size: "md",
    variant: "image",
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
    eyebrow: "Eyebrow",
    authors: [
      {
        _id: "1",
        href: "/author/first-last-name",
        name: "First Last Name",
      },
    ],
    reverse: false,
    link: {
      href: "/",
    },
    image: {
      src: "https://placeholdit.com/1920x1080/dddddd/999999",
      alt: "Placeholder",
      width: 150,
      height: 150,
    },
  },
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

const videoThumbnail = {
  src: "https://placeholdit.com/640x360/dddddd/999999",
  alt: "Video thumbnail",
  width: 640,
  height: 360,
};

export const Default: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageMd),
  args: {
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  },
};

export const WithoutLink: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageMd),
  args: {
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    link: undefined,
  },
};

export const Reverse: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageMd),
  args: {
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    reverse: true,
  },
};

export const TitleOnly: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageMd),
  args: {
    eyebrow: undefined,
    authors: undefined,
  },
};

export const SizeSmall: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageSm),
  args: { size: "sm" },
};

export const SizeExtraSmall: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageSm),
  args: { size: "xs" },
};

export const SizeSmallReverse: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageSm),
  args: { size: "sm", reverse: true },
};

export const SizeExtraSmallReverse: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageSm),
  args: { size: "xs", reverse: true },
};

const authorAvatar = {
  src: "/avatar.jpg",
  alt: "Profile photo",
};

export const Author: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.authorMd),
  args: {
    variant: "author",
    description: undefined,
    image: authorAvatar,
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
};

export const AuthorReverse: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.authorMd),
  args: {
    variant: "author",
    description: undefined,
    image: authorAvatar,
    reverse: true,
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
};

export const AuthorSmall: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.authorSm),
  args: {
    variant: "author",
    size: "sm",
    description: undefined,
    image: authorAvatar,
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
};

export const AuthorSmallReverse: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.authorSm),
  args: {
    variant: "author",
    size: "sm",
    description: undefined,
    image: authorAvatar,
    reverse: true,
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
};

export const WithComments: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.imageWithComments),
  args: {
    comments: "100+",
    description: undefined,
  },
};

export const Video: Story = {
  args: {
    variant: "video",
    className: "max-w-[414px]",
    description: undefined,
    eyebrow: undefined,
    authors: undefined,
    image: videoThumbnail,
    videoDuration: "11:30",
  },
  render: (args) => <Card {...args} />,
};

export const VideoReverse: Story = {
  args: {
    variant: "video",
    className: "max-w-[414px]",
    description: undefined,
    eyebrow: undefined,
    authors: undefined,
    image: videoThumbnail,
    reverse: true,
    videoDuration: "11:30",
  },
  render: (args) => <Card {...args} />,
};

export const VideoSmall: Story = {
  args: {
    variant: "video",
    size: "sm",
    className: "max-w-[260px]",
    description: undefined,
    eyebrow: undefined,
    authors: undefined,
    image: videoThumbnail,
    videoDuration: "11:30",
  },
  render: (args) => <Card {...args} />,
};

export const VideoSmallReverse: Story = {
  args: {
    variant: "video",
    size: "sm",
    className: "max-w-[260px]",
    description: undefined,
    eyebrow: undefined,
    authors: undefined,
    image: videoThumbnail,
    reverse: true,
    videoDuration: "11:30",
  },
  render: (args) => <Card {...args} />,
};

export const VideoExtraSmall: Story = {
  args: {
    variant: "video",
    size: "xs",
    className: "max-w-[266px]",
    description: undefined,
    eyebrow: undefined,
    authors: undefined,
    image: videoThumbnail,
    videoDuration: "11:30",
  },
  render: (args) => <Card {...args} />,
};

const magazineCoverImage = {
  src: "https://placeholdit.com/300x400/dddddd/999999",
  alt: "Magazine cover",
  width: 300,
  height: 400,
};

export const MagazineCoverCard: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.magazineCover),
  args: {
    variant: "magazineCover",
    title: "April 2026",
    eyebrow: "Latest Issue",
    actionLabel: "View The Issue",
    authors: undefined,
    description: undefined,
    image: magazineCoverImage,
    link: { href: "/magazine/april-2026" },
  },
};

export const MagazineCoverCardTitleOnly: Story = {
  render: renderCardInFrame(cardStoryFrameWidth.magazineCover),
  args: {
    variant: "magazineCover",
    title: "March 2026",
    authors: undefined,
    description: undefined,
    image: magazineCoverImage,
    link: { href: "/magazine/march-2026" },
  },
};

export const VideoExtraSmallReverse: Story = {
  args: {
    variant: "video",
    size: "xs",
    className: "max-w-[266px]",
    description: undefined,
    eyebrow: undefined,
    authors: undefined,
    image: videoThumbnail,
    reverse: true,
    videoDuration: "11:30",
  },
  render: (args) => <Card {...args} />,
};
