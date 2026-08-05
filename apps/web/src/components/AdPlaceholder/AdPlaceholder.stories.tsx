import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";

const meta = {
  title: "Custom Components/Ads",
  component: AdPlaceholder,
  parameters: {
    docs: {
      description: {
        component:
          "Placeholder frames for standard IAB ad sizes including billboard, leaderboard, portrait, and medium rectangle, with optional breaker layouts. Use the stories in the sidebar to preview each variant.",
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
    breaker: { control: "boolean" },
    showLabel: { control: "boolean" },
  },
  args: {
    variant: "billboard",
    breaker: false,
    showLabel: true,
  },
} satisfies Meta<typeof AdPlaceholder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Figma: Billboard — 970 × 250 px */
export const Billboard: Story = {
  args: { variant: "billboard" },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Billboard Breaker — 970 × 250 px, full-bleed container */
export const BillboardBreaker: Story = {
  args: { variant: "billboard", breaker: true },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Leaderboard — 728 × 90 px */
export const Leaderboard: Story = {
  args: { variant: "leaderboard" },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Leaderboard Breaker — 728 × 90 px, full-bleed container */
export const LeaderboardBreaker: Story = {
  args: { variant: "leaderboard", breaker: true },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Mobile Leaderboard — 320 × 50 px */
export const MobileLeaderboard: Story = {
  args: { variant: "mobileLeaderboard" },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Mobile Leaderboard Breaker — 320 × 50 px, full-bleed container */
export const MobileLeaderboardBreaker: Story = {
  args: { variant: "mobileLeaderboard", breaker: true },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Portrait — 300 × 600 px */
export const Portrait: Story = {
  args: { variant: "portrait" },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Portrait Breaker — 300 × 600 px, full-bleed container */
export const PortraitBreaker: Story = {
  args: { variant: "portrait", breaker: true },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Medium Rectangle — 300 × 250 px */
export const MediumRectangle: Story = {
  args: { variant: "mediumRectangle" },
  render: (args) => <AdPlaceholder {...args} />,
};

/** Figma: Medium Rectangle Breaker — 300 × 250 px, full-bleed container */
export const MediumRectangleBreaker: Story = {
  args: { variant: "mediumRectangle", breaker: true },
  render: (args) => <AdPlaceholder {...args} />,
};
