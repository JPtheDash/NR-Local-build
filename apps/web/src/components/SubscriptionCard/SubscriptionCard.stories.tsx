import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SubscriptionCard } from "@/components/SubscriptionCard/SubscriptionCard";

const meta = {
  title: "Custom Components/Subscription Card",
  component: SubscriptionCard,
  args: {
    planName: "NRPLUS Digital",
    discountLabel: "20% Discount Applied",
  },
} satisfies Meta<typeof SubscriptionCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Plan name with discount badge */
export const PlanWithDiscountBadge: Story = {};
