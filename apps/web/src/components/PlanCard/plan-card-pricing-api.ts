import { formatPlanPrice } from "@/lib/recurly/format-plan-price";
import { fetchRecurlyPlanPricing } from "@/lib/recurly/plans";

export type PlanCardPricingApiData = {
  price?: string;
  discountPrice?: string;
  badge?: string;
};

export async function fetchPlanCardPricing(
  planCode: string,
  couponCode?: string | null,
): Promise<PlanCardPricingApiData> {
  const pricing = await fetchRecurlyPlanPricing(planCode, couponCode);
  if (pricing == null) {
    return {};
  }

  const basePrice = await formatPlanPrice(
    pricing.unitAmount,
    pricing.intervalUnit,
    pricing.intervalLength,
  );

  if (pricing.couponDiscountedAmount != null) {
    return {
      price: await formatPlanPrice(
        pricing.couponDiscountedAmount,
        pricing.intervalUnit,
        pricing.intervalLength,
      ),
      discountPrice: basePrice,
    };
  }

  return { price: basePrice };
}
