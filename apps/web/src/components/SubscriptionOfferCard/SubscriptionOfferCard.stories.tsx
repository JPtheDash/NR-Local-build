import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import { SubscriptionOfferCard } from "@/components/SubscriptionOfferCard/SubscriptionOfferCard";

type SubscriptionOfferCardStoryProps = ComponentProps<
  typeof SubscriptionOfferCard
>;

const renderInFrame = (args: SubscriptionOfferCardStoryProps) => (
  <div className="max-w-103">
    <SubscriptionOfferCard {...args} />
  </div>
);

const meta = {
  title: "Cards/Subscription Offer Card",
  component: SubscriptionOfferCard,
  args: {
    name: "The Archive",
    headline: "Add $2 to your plan",
    benefits: ["List item copy lorem ipsum"],
  },
  render: renderInFrame,
} satisfies Meta<typeof SubscriptionOfferCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    selected: false,
  },
};

export const Selected: Story = {
  args: {
    selected: true,
  },
};

export const BadgeActive: Story = {
  args: {
    selected: false,
    badge: "Best Deal",
  },
};

export const BadgeActiveSelected: Story = {
  args: {
    selected: true,
    badge: "Best Deal",
  },
};
