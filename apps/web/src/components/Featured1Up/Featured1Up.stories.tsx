import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Featured1Up } from "@/components/Featured1Up/Featured1Up";
import { mockFeatured1UpPackage } from "@/components/Featured1Up/Featured1Up.mocks";

const featuredImage = {
  alt: "Featured article image",
  height: 604,
  src: "https://placeholdit.com/604x604/dddddd/999999",
  width: 604,
};

const relatedStoryImage = {
  alt: "Related story thumbnail",
  height: 80,
  src: "https://placeholdit.com/80x80/dddddd/999999",
  width: 80,
};

const packageArgs = {
  ...mockFeatured1UpPackage,
  featured: {
    ...mockFeatured1UpPackage.featured,
    image: featuredImage,
  },
  relatedStories: mockFeatured1UpPackage.relatedStories?.map((story) => ({
    ...story,
    image: relatedStoryImage,
  })),
};

const meta = {
  title: "Blocks/Featured 1-Up",
  component: Featured1Up,
  parameters: {
    docs: {
      description: {
        component:
          "Single featured story layout with optional related stories and a video variant. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    topSpacing: { control: "boolean" },
    featured: { control: false },
    relatedStories: { control: false },
  },
  args: packageArgs,
} satisfies Meta<typeof Featured1Up>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: packageArgs,
  render: (args) => <Featured1Up {...args} />,
};

export const WithoutRelatedStories: Story = {
  args: {
    ...packageArgs,
    relatedStories: undefined,
  },
  render: (args) => <Featured1Up {...args} />,
};

export const WithoutTopSpacing: Story = {
  args: {
    ...packageArgs,
    topSpacing: false,
  },
  render: (args) => <Featured1Up {...args} />,
};

export const VideoFeatured: Story = {
  args: {
    ...packageArgs,
    featured: {
      ...packageArgs.featured,
      variant: "video",
    },
  },
  render: (args) => <Featured1Up {...args} />,
};
