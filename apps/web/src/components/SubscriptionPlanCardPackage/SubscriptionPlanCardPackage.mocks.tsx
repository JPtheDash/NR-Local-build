import { Suspense } from "react";

import {
  mockMarketingAnnualPlan,
  mockMarketingMonthlyPlan,
  mockMarketingPrintPlan,
} from "@/components/PlanCard/PlanCard.mocks";
import { PlanCardPricingServer } from "@/components/PlanCard/PlanCardPricingServer";
import { PlanCardPricingSkeleton } from "@/components/PlanCard/PlanCardPricingSkeleton";
import type { SubscriptionPlanCardPackageMarketingPlan } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";

export const mockThreeMarketingPlans: SubscriptionPlanCardPackageMarketingPlan[] =
  [
    {
      ...mockMarketingMonthlyPlan,
      pricingSlot: (
        <Suspense fallback={<PlanCardPricingSkeleton />}>
          <PlanCardPricingServer planId={mockMarketingMonthlyPlan.id} />
        </Suspense>
      ),
    },
    {
      ...mockMarketingAnnualPlan,
      pricingSlot: (
        <Suspense fallback={<PlanCardPricingSkeleton />}>
          <PlanCardPricingServer planId={mockMarketingAnnualPlan.id} />
        </Suspense>
      ),
    },
    {
      ...mockMarketingPrintPlan,
      pricingSlot: (
        <Suspense fallback={<PlanCardPricingSkeleton />}>
          <PlanCardPricingServer planId={mockMarketingPrintPlan.id} />
        </Suspense>
      ),
    },
  ];
