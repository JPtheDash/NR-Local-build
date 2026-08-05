import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { UpsellPage } from "@/components/UpsellPage/UpsellPage";

const defaultArgs = {
  sessionToken: "story-session-token",
  offerExpiresAt: "May 13th, 2026",
  title: "Upgrade to Print & NRPLUS Digital",
  pricePerWeek: "$0.23",
  savingsAmount: "$78",
  weeklyPrice: "$1.00",
  discountPercent: 60,
  dueToday: "$52.00",
  savedAmount: "$78",
};

const pageDecorator = (Story: React.ComponentType) => (
  <>
    <BasicHeader />
    <Story />
  </>
);

const meta = {
  title: "Pages/Upsell Page",
  component: UpsellPage,
  args: defaultArgs,
  decorators: [pageDecorator],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof UpsellPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
