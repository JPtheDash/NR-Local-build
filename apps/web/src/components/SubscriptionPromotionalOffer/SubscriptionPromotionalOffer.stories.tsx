import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { action } from "storybook/actions";

import { SubscriptionPromotionalOffer } from "@/components/SubscriptionPromotionalOffer/SubscriptionPromotionalOffer";
import type { SubscriptionPromotionalOfferProps } from "@/components/SubscriptionPromotionalOffer/SubscriptionPromotionalOffer";

const mockPlans: SubscriptionPromotionalOfferProps["plans"] = [
  {
    id: "add-one",
    name: "The Archive",
    headline: "Add $1 to your plan",
    badge: "Best Deal",
    benefits: ["List item copy lorem ipsum"],
  },
  {
    id: "add-two",
    name: "The Archive",
    headline: "Add $2 to your plan",
    badge: "Best Deal",
    benefits: ["List item copy lorem ipsum"],
  },
  {
    id: "add-three",
    name: "The Archive",
    headline: "Add $3 to your plan",
    benefits: ["List item copy lorem ipsum"],
  },
];

const meta = {
  title: "Blocks/Subscription Promotional Offer",
  component: SubscriptionPromotionalOffer,
  args: {
    headline: "Upgrade Your Plan",
    subheading:
      "Subscribe to get unlimited access with an NRPLUS subscription.",
    plans: mockPlans,
    defaultSelectedPlanId: "add-two",
    savedPaymentLast4: "0989",
    onPlanSelect: action("onPlanSelect"),
    onPurchase: action("onPurchase"),
  },
} satisfies Meta<typeof SubscriptionPromotionalOffer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
