import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { VideoFirstContentPackage } from "@/components/VideoFirstContentPackage/VideoFirstContentPackage";

import { mockTabs } from "./VideoFirstContentPackage.mocks";

const defaultArgs = {
  label: "Explore Our Series",
  tabs: mockTabs,
  topSpacing: true,
  viewAllHref: "/podcasts",
};

const meta = {
  title: "Blocks/Video First Content Package",
  component: VideoFirstContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Video-first series section with a filterable series tab row, a hero episode with watch CTAs, and a row of recent episode cards.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    secondaryText: { control: "text" },
    viewAllHref: { control: "text" },
    topSpacing: { control: "boolean" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    tabs: { control: false },
  },
  args: defaultArgs,
} satisfies Meta<typeof VideoFirstContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: defaultArgs,
};

export const WithoutViewAll: Story = {
  args: {
    ...defaultArgs,
    viewAllHref: undefined,
  },
};

export const WithoutTopSpacing: Story = {
  args: {
    ...defaultArgs,
    topSpacing: false,
  },
};

export const SingleSeries: Story = {
  args: {
    ...defaultArgs,
    tabs: mockTabs.slice(0, 1),
  },
};
