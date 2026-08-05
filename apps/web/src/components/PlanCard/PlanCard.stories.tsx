import { Suspense } from "react";

import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import { PlanCard } from "@/components/PlanCard/PlanCard";
import {
  mockAnnualPlan,
  mockMarketingAnnualPlan,
  mockMarketingMonthlyPlan,
  mockMonthlyPlan,
  mockSubscribedPlan,
  storyMarketingPlanImage,
} from "@/components/PlanCard/PlanCard.mocks";
import { PlanCardPricingServer } from "@/components/PlanCard/PlanCardPricingServer";
import { PlanCardPricingSkeleton } from "@/components/PlanCard/PlanCardPricingSkeleton";

/**
 * Figma component frame widths for Storybook preview only.
 * PlanCard is w-full; these constrain the canvas to match design review layouts.
 */
const planCardStoryFrameWidth = {
  default: "max-w-[330px]",
} as const;

type PlanCardStoryProps = ComponentProps<typeof PlanCard>;

const renderPlanCardInFrame = (args: PlanCardStoryProps) => (
  <div className={planCardStoryFrameWidth.default}>
    <PlanCard {...args} />
  </div>
);

const meta = {
  title: "Cards/Plan Card",
  component: PlanCard,
  parameters: {
    docs: {
      description: {
        component:
          "Subscription plan card with standard and marketing variants. The marketing variant adds imagery and an expanded annual-selected state. Use inside SubscriptionPlanCardPackage for interactive radio group behavior.",
      },
    },
  },
} satisfies Meta<typeof PlanCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    plan: mockMonthlyPlan,
    selected: false,
    pricingSlot: (
      <Suspense fallback={<PlanCardPricingSkeleton />}>
        <PlanCardPricingServer planId={mockMonthlyPlan.id} />
      </Suspense>
    ),
  },
  render: renderPlanCardInFrame,
};

export const Selected: Story = {
  args: {
    plan: mockAnnualPlan,
    selected: true,
    pricingSlot: (
      <Suspense fallback={<PlanCardPricingSkeleton />}>
        <PlanCardPricingServer planId={mockAnnualPlan.id} />
      </Suspense>
    ),
  },
  render: renderPlanCardInFrame,
};

export const Marketing: Story = {
  args: {
    variant: "marketing",
    plan: { ...mockMarketingMonthlyPlan, image: storyMarketingPlanImage },
    selected: false,
    pricingSlot: (
      <Suspense fallback={<PlanCardPricingSkeleton />}>
        <PlanCardPricingServer planId={mockMarketingMonthlyPlan.id} />
      </Suspense>
    ),
  },
  render: renderPlanCardInFrame,
};

export const MarketingSelected: Story = {
  args: {
    variant: "marketing",
    plan: { ...mockMarketingAnnualPlan, image: storyMarketingPlanImage },
    selected: true,
    pricingSlot: (
      <Suspense fallback={<PlanCardPricingSkeleton />}>
        <PlanCardPricingServer planId={mockMarketingAnnualPlan.id} />
      </Suspense>
    ),
  },
  render: renderPlanCardInFrame,
};

export const AlreadySubscribed: Story = {
  args: {
    plan: mockSubscribedPlan,
    selected: false,
    pricingSlot: null,
  },
  render: renderPlanCardInFrame,
};

export const MarketingAlreadySubscribed: Story = {
  args: {
    variant: "marketing",
    plan: {
      ...mockMarketingAnnualPlan,
      image: storyMarketingPlanImage,
      alreadySubscribed: true,
    },
    selected: false,
    pricingSlot: null,
  },
  render: renderPlanCardInFrame,
};
