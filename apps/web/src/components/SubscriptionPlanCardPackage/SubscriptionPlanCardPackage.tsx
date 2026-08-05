"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type {
  MarketingPlanCardData,
  PlanCardData,
} from "@/components/PlanCard/PlanCard";
import { PlanCard } from "@/components/PlanCard/PlanCard";
import { getPlanCardDetailsId } from "@/components/PlanCard/plan-card-details-id";
import { cn } from "@/lib/cn";

export type SubscriptionPlanCardPackagePlan = PlanCardData &
  Readonly<{
    pricingSlot?: ReactNode;
  }>;

export type SubscriptionPlanCardPackageMarketingPlan = MarketingPlanCardData &
  Readonly<{
    pricingSlot?: ReactNode;
  }>;

type SubscriptionPlanCardPackageStandardProps = Readonly<{
  plans: SubscriptionPlanCardPackagePlan[];
  marketing?: false;
  defaultSelectedPlanId?: string;
  onPlanSelect?: (planId: string) => void;
  className?: string;
}>;

type SubscriptionPlanCardPackageMarketingProps = Readonly<{
  plans: SubscriptionPlanCardPackageMarketingPlan[];
  marketing: true;
  defaultSelectedPlanId?: string;
  onPlanSelect?: (planId: string) => void;
  className?: string;
}>;

export type SubscriptionPlanCardPackageProps =
  | SubscriptionPlanCardPackageStandardProps
  | SubscriptionPlanCardPackageMarketingProps;

export const SubscriptionPlanCardPackage = ({
  defaultSelectedPlanId,
  onPlanSelect,
  className,
  marketing,
  plans,
}: SubscriptionPlanCardPackageProps) => {
  const [selectedPlanId, setSelectedPlanId] = useState(defaultSelectedPlanId);
  const { t } = useTranslation("subscription");

  const handleValueChange = (planId: string) => {
    setSelectedPlanId(planId);
    onPlanSelect?.(planId);
  };

  const itemClassName = cn(
    "rounded-base focus-visible:outline-border-checkbox-default-hover col-span-4 min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 data-disabled:cursor-not-allowed",
    plans.length === 4 ? "md:col-span-3" : "md:col-span-4",
  );

  return (
    <section className={cn("grid-standard", className)}>
      <RadioGroupPrimitive.Root
        value={selectedPlanId ?? ""}
        onValueChange={handleValueChange}
        aria-label={t("planCardPackage.groupLabel")}
        className="col-span-4 grid grid-cols-subgrid gap-4 md:col-span-12 md:gap-(--grid-gutter)"
      >
        {marketing
          ? plans.map((plan) => (
              <RadioGroupPrimitive.Item
                key={plan.id}
                value={plan.id}
                disabled={plan.alreadySubscribed}
                aria-label={
                  plan.alreadySubscribed
                    ? t("planCard.selectPlanSubscribed", { name: plan.name })
                    : t("planCard.selectPlan", { name: plan.name })
                }
                aria-describedby={getPlanCardDetailsId(plan.id)}
                className={itemClassName}
                data-testid="plan-card-radio"
              >
                <PlanCard
                  variant="marketing"
                  plan={plan}
                  selected={selectedPlanId === plan.id}
                  pricingSlot={plan.pricingSlot}
                />
              </RadioGroupPrimitive.Item>
            ))
          : plans.map((plan) => (
              <RadioGroupPrimitive.Item
                key={plan.id}
                value={plan.id}
                disabled={plan.alreadySubscribed}
                aria-label={
                  plan.alreadySubscribed
                    ? t("planCard.selectPlanSubscribed", { name: plan.name })
                    : t("planCard.selectPlan", { name: plan.name })
                }
                aria-describedby={getPlanCardDetailsId(plan.id)}
                className={itemClassName}
                data-testid="plan-card-radio"
              >
                <PlanCard
                  plan={plan}
                  selected={selectedPlanId === plan.id}
                  pricingSlot={plan.pricingSlot}
                />
              </RadioGroupPrimitive.Item>
            ))}
      </RadioGroupPrimitive.Root>
    </section>
  );
};

SubscriptionPlanCardPackage.displayName = "SubscriptionPlanCardPackage";
