import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PaywallIndicator } from "./PaywallIndicator";

const meta = {
  title: "Article/Paywall Indicator",
  component: PaywallIndicator,
} satisfies Meta<typeof PaywallIndicator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    accessLevel: {
      title: "NR Plus",
      subscriptionLandingPageUrl: "/subscribe/dca",
    },
    articlePath: "/culture/some-article",
  },
};

export const NoSubscriptionLandingPageUrl: Story = {
  args: {
    accessLevel: { title: "NR Plus" },
    articlePath: "/culture/some-article",
  },
};

export const NoAccessLevelTitle: Story = {
  args: {
    accessLevel: null,
    articlePath: null,
  },
};
