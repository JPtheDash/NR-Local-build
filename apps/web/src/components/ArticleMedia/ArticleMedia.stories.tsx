import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleMedia } from "./ArticleMedia";

const image = {
  alt: "The Cost of Fraud magazine cover",
  sizes: "(min-width: 90rem) 50vw, 100vw",
  src: "https://placeholdit.com/720x432/dddddd/999999",
  width: 720,
  height: 432,
};

const videoThumbnail = {
  alt: "",
  sizes: "(min-width: 90rem) 50vw, 100vw",
  src: "https://placeholdit.com/720x437/dddddd/999999",
  width: 720,
  height: 437,
};

const meta = {
  title: "Article/Article Media",
  component: ArticleMedia,
} satisfies Meta<typeof ArticleMedia>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Image: Story = {
  args: {
    kind: "image",
    image,
    caption: "illustration by Alex Anderson",
  },
};

export const ImageNoCaption: Story = {
  args: {
    kind: "image",
    image,
  },
};

export const VideoHorizontal: Story = {
  args: {
    kind: "video",
    videoSrc: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnail: videoThumbnail,
    videoTitle: "The Cost of Fraud: The New Issue of NR Is Out",
    orientation: "horizontal",
  },
};

export const VideoVertical: Story = {
  args: {
    kind: "video",
    videoSrc: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnail: videoThumbnail,
    videoTitle: "The Cost of Fraud: The New Issue of NR Is Out",
    orientation: "vertical",
  },
};
