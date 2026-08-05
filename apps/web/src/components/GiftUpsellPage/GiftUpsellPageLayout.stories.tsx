import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { GiftUpsellConfirmationAlert } from "@/components/GiftUpsellPage/GiftUpsellConfirmationAlert";
import { GiftUpsellPage } from "@/components/GiftUpsellPage/GiftUpsellPage";

const defaultArgs = {
  offerExpiresAt: "May 13th, 2026",
  title: "Gift National Review",
  subtitle: "Give the gift of a National Review Digital Subscription",
  plans: [
    { value: "1-month", label: "1 Month", badge: "$7.99" },
    { value: "3-months", label: "3 Months", badge: "$19.99" },
    { value: "12-months", label: "12 Months", badge: "$52.00" },
  ],
  defaultPlanValue: "1-month",
  pricePerWeek: "$0.50",
  savingsAmount: "$26",
  weeklyPrice: "$0.50",
  discountPercent: 50,
  dueToday: "$26.00",
  savedAmount: "$26",
};

const baseDecorator = (Story: React.ComponentType) => (
  <>
    <BasicHeader />
    <Story />
  </>
);

const purchasedDecorator = (Story: React.ComponentType) => (
  <>
    <GiftUpsellConfirmationAlert />
    <BasicHeader />
    <Story />
  </>
);

const meta = {
  title: "Pages/Gift Upsell Page",
  component: GiftUpsellPage,
  args: defaultArgs,
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof GiftUpsellPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [baseDecorator],
};

export const Purchased: Story = {
  decorators: [purchasedDecorator],
};
