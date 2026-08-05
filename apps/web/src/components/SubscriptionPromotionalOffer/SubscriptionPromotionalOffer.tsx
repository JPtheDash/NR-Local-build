"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Payment } from "@/components/Payment/Payment";
import { SubscriptionOfferCard } from "@/components/SubscriptionOfferCard/SubscriptionOfferCard";
import { cn } from "@/lib/cn";

export type SubscriptionPromotionalOfferPlan = Readonly<{
  id: string;
  name: string;
  headline: string;
  badge?: string;
  benefits?: string[];
}>;

export type SubscriptionPromotionalOfferProps = Readonly<{
  headline: string;
  subheading?: string;
  plans: SubscriptionPromotionalOfferPlan[];
  defaultSelectedPlanId?: string;
  onPlanSelect?: (planId: string) => void;
  savedPaymentLast4: string;
  isSubmitting?: boolean;
  onPurchase: () => void;
  className?: string;
}>;

export const SubscriptionPromotionalOffer = ({
  headline,
  subheading,
  plans,
  defaultSelectedPlanId,
  onPlanSelect,
  savedPaymentLast4,
  isSubmitting = false,
  onPurchase,
  className,
}: SubscriptionPromotionalOfferProps) => {
  const [selectedPlanId, setSelectedPlanId] = useState(defaultSelectedPlanId);
  const { t } = useTranslation("subscription");
  const visiblePlans = plans.slice(0, 3);

  const handleValueChange = (planId: string) => {
    setSelectedPlanId(planId);
    onPlanSelect?.(planId);
  };

  return (
    <section
      className={cn(
        "bg-bg-promo-offer-default w-full min-w-0 py-16 md:py-20",
        className,
      )}
    >
      <div className="grid-standard gap-y-8">
        <div className="col-span-12 flex flex-col gap-4 md:flex-row md:items-end md:gap-6">
          <h2 className="heading-lg-regular md:flex-1">{headline}</h2>
          {subheading != null && (
            <p className="body-md-regular md:max-w-131">{subheading}</p>
          )}
        </div>

        <div className="col-span-12 flex flex-col gap-4 md:flex-row md:items-stretch">
          <RadioGroupPrimitive.Root
            value={selectedPlanId ?? ""}
            onValueChange={handleValueChange}
            aria-label={t("planCardPackage.groupLabel")}
            className="contents"
          >
            {visiblePlans.map((plan) => (
              <RadioGroupPrimitive.Item
                key={plan.id}
                value={plan.id}
                asChild
                aria-label={t("planCard.selectOffer", {
                  name: plan.name,
                  headline: plan.headline,
                })}
                className="rounded-base focus-visible:outline-border-checkbox-default-hover min-w-0 flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <div className="h-full">
                  <SubscriptionOfferCard
                    name={plan.name}
                    headline={plan.headline}
                    badge={plan.badge}
                    benefits={plan.benefits}
                    selected={selectedPlanId === plan.id}
                    className="h-full"
                  />
                </div>
              </RadioGroupPrimitive.Item>
            ))}
          </RadioGroupPrimitive.Root>

          <Payment
            savedPaymentMethod={{ last4: savedPaymentLast4 }}
            multiCardAppendIcon
            disabled={isSubmitting}
            onPurchase={onPurchase}
            className="h-full md:w-75"
          />
        </div>
      </div>
    </section>
  );
};

SubscriptionPromotionalOffer.displayName = "SubscriptionPromotionalOffer";
