import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { VideoEmbedPlayer } from "./VideoEmbedPlayer";

const meta = {
  title: "Video Embed Player",
  component: VideoEmbedPlayer,
} satisfies Meta<typeof VideoEmbedPlayer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const YouTube: Story = {
  args: {
    src: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    title: "Me at the zoo",
  },
};

export const Vimeo: Story = {
  args: {
    src: "https://vimeo.com/76979871",
    title: "Vimeo Staff Pick",
  },
};

export const DirectFile: Story = {
  args: {
    src: "https://www.w3schools.com/html/mov_bbb.mp4",
    title: "Sample uploaded video file",
  },
};
