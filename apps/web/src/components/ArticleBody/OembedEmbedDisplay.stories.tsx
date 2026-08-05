import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { OembedEmbedDisplay } from "./OembedEmbedDisplay";

const meta = {
  title: "Article Body/oEmbed Display",
  component: OembedEmbedDisplay,
} satisfies Meta<typeof OembedEmbedDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Video: Story = {
  args: {
    result: {
      iframeSrc: "https://player.vimeo.com/video/76979871",
      height: 270,
    },
    href: "https://vimeo.com/76979871",
    title: "Embedded video",
    fallbackLabel: "Watch video",
    className: "aspect-video",
    preserveAspectRatio: true,
    allowFullScreen: true,
  },
};

export const GenericWithHeight: Story = {
  args: {
    result: {
      iframeSrc: "https://open.spotify.com/embed/track/11dFghVXANMlKmJXsNCbNl",
      height: 352,
    },
    href: "https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl",
    title: "Embedded content",
    fallbackLabel: "Open embedded content",
  },
};

export const Fallback: Story = {
  args: {
    result: null,
    href: "https://vimeo.com/76979871",
    title: "Embedded video",
    fallbackLabel: "Watch video",
  },
};
