import { SUBSCRIPTION_PLAN_BY_CODE_QUERY } from "@nr/sanity/queries";
import type { SUBSCRIPTION_PLAN_BY_CODE_QUERY_RESULT } from "@nr/sanity/types";

import { sanityFetch } from "@/sanity/live";

export type SubscriptionPlanByCode = NonNullable<
  SUBSCRIPTION_PLAN_BY_CODE_QUERY_RESULT[number]
>;

export async function getSubscriptionPlanByCode(
  planCode: string,
): Promise<SubscriptionPlanByCode | null> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: SUBSCRIPTION_PLAN_BY_CODE_QUERY,
    params: { planCode },
    perspective: "published",
    stega: false,
  });

  return data.find((plan) => plan != null) ?? null;
}
