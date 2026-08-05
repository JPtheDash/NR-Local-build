import type { PlanCardData } from "@/components/PlanCard/PlanCard";
import { PlanCardPricingServer } from "@/components/PlanCard/PlanCardPricingServer";
import { SubscriptionPlanCardPackage } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";

export type SubscriptionPlanCardPackageServerProps = Readonly<{
  plans: PlanCardData[];
  defaultSelectedPlanId?: string;
  className?: string;
}>;

export const SubscriptionPlanCardPackageServer = async ({
  plans,
  defaultSelectedPlanId,
  className,
}: SubscriptionPlanCardPackageServerProps) => {
  const plansWithPricing = await Promise.all(
    plans.map(async (plan) => ({
      ...plan,
      pricingSlot: await PlanCardPricingServer({
        planId: plan.id,
        couponCode: plan.couponCode,
      }),
    })),
  );

  return (
    <SubscriptionPlanCardPackage
      plans={plansWithPricing}
      defaultSelectedPlanId={defaultSelectedPlanId}
      className={className}
    />
  );
};

SubscriptionPlanCardPackageServer.displayName =
  "SubscriptionPlanCardPackageServer";
