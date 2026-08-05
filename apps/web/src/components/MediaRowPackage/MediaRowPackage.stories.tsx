import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { MediaRowPackage } from "@/components/MediaRowPackage/MediaRowPackage";
import { mockEpisodes } from "@/components/VideoFirstContentPackage/VideoFirstContentPackage.mocks";

const meta = {
  title: "Blocks/Media Row Package",
  component: MediaRowPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Dark full-bleed row of video and podcast episode cards with a View All link — used for an author's latest episodes, and reusable by any hub (topics, tags) that lists videos.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    viewAllHref: { control: "text" },
    episodes: { control: false },
    className: { control: "text" },
  },
  args: {
    label: "More from Charlie",
    episodes: mockEpisodes,
    viewAllHref: "/podcasts/the-charles-c-w-cooke-podcast",
  },
} satisfies Meta<typeof MediaRowPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutViewAll: Story = {
  args: { viewAllHref: undefined },
};
