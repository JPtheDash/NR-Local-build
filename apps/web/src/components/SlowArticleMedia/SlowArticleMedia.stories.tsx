import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SlowArticleMedia } from "./SlowArticleMedia";

const image = {
  alt: "A crowd rallies for the webathon",
  sizes: "(min-width: 90rem) 50vw, 100vw",
  src: "https://placeholdit.com/720x720/dddddd/999999",
  width: 720,
  height: 720,
};

const videoThumbnail = {
  alt: "Video thumbnail",
  sizes: "(min-width: 90rem) 50vw, 100vw",
  src: "https://placeholdit.com/720x720/dddddd/999999",
  width: 720,
  height: 720,
};

const meta = {
  title: "Article/Slow Article Media",
  component: SlowArticleMedia,
} satisfies Meta<typeof SlowArticleMedia>;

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
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    orientation: "horizontal",
    thumbnail: videoThumbnail,
  },
};

export const VideoVertical: Story = {
  args: {
    kind: "video",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    orientation: "vertical",
    thumbnail: videoThumbnail,
  },
};

export const VideoFile: Story = {
  args: {
    kind: "video",
    fileUrl: "https://cdn.sanity.io/files/example/production/video.mp4",
    thumbnail: videoThumbnail,
  },
};
