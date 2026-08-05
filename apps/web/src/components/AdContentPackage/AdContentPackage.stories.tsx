import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AdContentPackage } from "@/components/AdContentPackage/AdContentPackage";

const meta = {
  title: "Blocks/Ad Content Package",
  component: AdContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Editor-configurable ad unit for the Homepage content package list. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "billboard",
        "leaderboard",
        "mobileLeaderboard",
        "portrait",
        "mediumRectangle",
      ],
    },
  },
  args: {
    variant: "billboard",
  },
} satisfies Meta<typeof AdContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Billboard: Story = {
  args: { variant: "billboard" },
};

export const Leaderboard: Story = {
  args: { variant: "leaderboard" },
};

export const MobileLeaderboard: Story = {
  args: { variant: "mobileLeaderboard" },
};

export const PortraitMedium: Story = {
  args: { variant: "portrait" },
};

export const Rectangle: Story = {
  args: { variant: "mediumRectangle" },
};
