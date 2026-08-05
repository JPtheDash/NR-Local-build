import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  mockAnnualPlan,
  mockMonthlyPlan,
  mockPrintPlan,
} from "@/components/PlanCard/PlanCard.mocks";
import { SubscriptionPlanCardPackage } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";
import { mockThreeMarketingPlans } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage.mocks";

const meta = {
  title: "Blocks/Subscription Plan Card Package",
  component: SubscriptionPlanCardPackage,
  args: {
    defaultSelectedPlanId: "annual",
  },
} satisfies Meta<typeof SubscriptionPlanCardPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ThreePlans: Story = {
  args: {
    plans: [mockMonthlyPlan, mockAnnualPlan, mockPrintPlan],
    defaultSelectedPlanId: "annual",
  },
};

export const WithAlreadySubscribedPlan: Story = {
  args: {
    plans: [
      { ...mockAnnualPlan, alreadySubscribed: true },
      mockMonthlyPlan,
      mockPrintPlan,
    ],
    defaultSelectedPlanId: "monthly",
  },
};

export const Marketing: Story = {
  args: {
    plans: mockThreeMarketingPlans,
    marketing: true,
    defaultSelectedPlanId: "monthly",
  },
};

export const MarketingAnnualSelected: Story = {
  args: {
    plans: mockThreeMarketingPlans,
    marketing: true,
    defaultSelectedPlanId: "annual",
  },
};
