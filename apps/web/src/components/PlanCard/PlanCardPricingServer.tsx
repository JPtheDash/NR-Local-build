import { getT } from "next-i18next/server";

import { PlanCardPricingDisplay } from "@/components/PlanCard/PlanCardPricingDisplay";
import { fetchPlanCardPricing } from "@/components/PlanCard/plan-card-pricing-api";

export type PlanCardPricingServerProps = Readonly<{
  planId: string;
  couponCode?: string | null;
}>;

export async function PlanCardPricingServer({
  planId,
  couponCode,
}: PlanCardPricingServerProps) {
  let pricing;
  try {
    pricing = await fetchPlanCardPricing(planId, couponCode);
  } catch {
    const { t } = await getT("subscription", { lng: "en" });
    return (
      <div className="flex w-full items-center">
        <span className="body-sm-regular text-text-base-destructive">
          {t("pricingError")}
        </span>
      </div>
    );
  }

  return <PlanCardPricingDisplay {...pricing} />;
}

PlanCardPricingServer.displayName = "PlanCardPricingServer";
