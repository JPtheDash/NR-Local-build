import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SubscriptionCancelledConfirmation } from "@/components/SubscriptionCancelledConfirmation/SubscriptionCancelledConfirmation";
import { mockSubscriptionCancelledConfirmation } from "@/components/SubscriptionCancelledConfirmation/SubscriptionCancelledConfirmation.mocks";

const meta = {
  title: "Custom Components/Subscription Cancelled Confirmation",
  component: SubscriptionCancelledConfirmation,
  args: mockSubscriptionCancelledConfirmation,
} satisfies Meta<typeof SubscriptionCancelledConfirmation>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
