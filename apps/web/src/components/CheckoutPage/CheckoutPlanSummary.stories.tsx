import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CheckoutPlanSummary } from "@/components/CheckoutPage/CheckoutPlanSummary";

const meta = {
  title: "CheckoutPage/CheckoutPlanSummary",
  component: CheckoutPlanSummary,
  args: {
    planName: "NRPLUS Digital Annual",
  },
} satisfies Meta<typeof CheckoutPlanSummary>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDiscount: Story = {
  args: {
    discountLabel: "60% Discount Applied",
  },
};

export const WithSavingsLabel: Story = {
  args: {
    discountLabel: "You saved $58",
  },
};

export const LongPlanName: Story = {
  args: {
    planName: "Print & NRPLUS Digital Annual Subscription",
    discountLabel: "2 months free",
  },
};
