import { Suspense } from "react";

import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { LowDensityContentPackage } from "@/components/LowDensityContentPackage/LowDensityContentPackage";
import {
  createAuthorItems,
  createMagazineItems,
} from "@/components/LowDensityContentPackage/LowDensityContentPackage.mocks";
import { LowDensityImageTextContentPackage } from "@/components/LowDensityImageTextContentPackage/LowDensityImageTextContentPackage";
import { mockImageTextItems } from "@/components/LowDensityImageTextContentPackage/LowDensityImageTextContentPackage.mocks";
import {
  mockAnnualPlan,
  mockMonthlyPlan,
  mockPrintPlan,
} from "@/components/PlanCard/PlanCard.mocks";
import { PlanCardPricingServer } from "@/components/PlanCard/PlanCardPricingServer";
import { PlanCardPricingSkeleton } from "@/components/PlanCard/PlanCardPricingSkeleton";
import { SubscriptionLandingPageContent } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageContent";
import {
  mockGiftPlans,
  mockGroupPlans,
  mockIndividualPlans,
} from "@/components/SubscriptionLandingPage/SubscriptionLandingPage.mocks";
import type { SubscriptionPlanCardPackagePlan } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";

const addPricingSlot = <T extends SubscriptionPlanCardPackagePlan>(
  plans: T[],
): T[] =>
  plans.map((plan) => ({
    ...plan,
    pricingSlot: (
      <Suspense fallback={<PlanCardPricingSkeleton />}>
        <PlanCardPricingServer planId={plan.id} />
      </Suspense>
    ),
  }));

const standardPlans = addPricingSlot([
  mockMonthlyPlan,
  mockAnnualPlan,
  mockPrintPlan,
]);

const pageDecorator = (Story: React.ComponentType) => (
  <div className="bg-bg-base-primary min-h-screen">
    <BasicHeader
      color="blue"
      subheading="A better way to keep up with the news."
    />
    <main className="grid-standard pb-24 md:pb-12">
      <Story />
    </main>
  </div>
);

const meta = {
  title: "Pages/Subscription Landing Page",
  component: SubscriptionLandingPageContent,
  args: {
    plans: {
      individual: addPricingSlot(mockIndividualPlans),
      group: addPricingSlot(mockGroupPlans),
      gift: addPricingSlot(mockGiftPlans),
    },
    defaultPlanType: "individual",
    defaultSelectedPlanId: "individual-annual",
    className: "col-span-12",
  },
  decorators: [pageDecorator],
} satisfies Meta<typeof SubscriptionLandingPageContent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    plans: {
      individual: standardPlans,
      group: standardPlans,
      gift: standardPlans,
    },
  },
};

export const HiddenEmptyTab: Story = {
  name: "Empty Tab Hidden (No Gift Plans)",
  args: {
    plans: {
      individual: standardPlans,
      group: standardPlans,
      gift: [],
    },
  },
};

export const WithLowDensityContentPackages: Story = {
  args: {
    plans: {
      individual: standardPlans,
      group: standardPlans,
      gift: standardPlans,
    },
  },
  decorators: [
    (Story) => (
      <>
        <Story />
        <LowDensityContentPackage
          className="col-span-12"
          items={createMagazineItems(4, "from-the-magazine")}
          label="From the Magazine"
        />
        <LowDensityContentPackage
          className="col-span-12"
          items={createAuthorItems(4, "writers")}
          label="Writers You'll Be Reading"
        />
        <LowDensityImageTextContentPackage
          className="col-span-12"
          items={mockImageTextItems}
          label="What You Get"
        />
      </>
    ),
  ],
};

export const SingleTabWithoutControls: Story = {
  name: "Single Visible Tab (Tab Controls Hidden)",
  args: {
    plans: {
      individual: standardPlans,
      group: [],
      gift: [],
    },
    defaultPlanType: "individual",
  },
};
