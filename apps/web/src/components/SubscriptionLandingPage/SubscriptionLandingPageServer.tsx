import { auth } from "@clerk/nextjs/server";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { stegaClean } from "next-sanity";

import { isRelativeUrl } from "@nr/shared/redirect";

import type { SUBSCRIPTION_LANDING_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type { PlanCardData } from "@/components/PlanCard/PlanCard";
import { SubscriptionLandingPage } from "@/components/SubscriptionLandingPage/SubscriptionLandingPage";
import type { PlanType } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageContent";
import { getExactLiveSubscriptionMap } from "@/lib/checkout/plan-eligibility";
import { getSubscriptionLandingPage } from "@/sanity/get-subscription-landing-page";
import { getRequestFetchOptions } from "@/sanity/live";

type SanityOffer = NonNullable<
  NonNullable<SUBSCRIPTION_LANDING_PAGE_QUERY_RESULT>["offers"]
>[number];

type Props = Readonly<{
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ returnUrl?: string | string[] }>;
}>;

async function resolveReturnUrl(
  searchParams: Props["searchParams"],
): Promise<string | undefined> {
  const { returnUrl } = await searchParams;
  const returnUrlParam = Array.isArray(returnUrl) ? undefined : returnUrl;
  // Invalid/absolute returnUrl values are dropped here, not stored.
  return isRelativeUrl(returnUrlParam) ? returnUrlParam : undefined;
}

function toPlanCard(
  planCode: string,
  { displayName, benefits, couponCode, requiresShipping }: SanityOffer,
  subscribedByCode: Map<string, boolean>,
): PlanCardData {
  const cleanCouponCode = stegaClean(couponCode);
  return {
    id: planCode,
    name: displayName ?? planCode,
    benefits: benefits ?? [],
    alreadySubscribed: subscribedByCode.get(planCode) ?? false,
    ...(cleanCouponCode != null && { couponCode: cleanCouponCode }),
    ...(requiresShipping === true && { requiresShipping: true }),
  };
}

async function resolveSubscribedByCode(
  userId: string | null,
  planCodes: string[],
): Promise<Map<string, boolean>> {
  if (userId == null || planCodes.length === 0) {
    return new Map();
  }
  try {
    return await getExactLiveSubscriptionMap(userId, planCodes);
  } catch (error) {
    // Eligibility is best-effort: a Recurly outage must not break the landing
    // page. Rethrow the prerender-abort signal so it isn't swallowed.
    unstable_rethrow(error);
    return new Map();
  }
}

export async function SubscriptionLandingPageServerInner({
  params,
  searchParams,
}: Props) {
  const [{ slug: segments }, returnUrl, { userId }] = await Promise.all([
    params,
    resolveReturnUrl(searchParams),
    auth(),
  ]);
  const slug = segments?.[0] ?? "default";
  const { perspective, stega } = await getRequestFetchOptions();
  const page = await getSubscriptionLandingPage({ perspective, stega, slug });

  const offers = page?.offers ?? [];
  const planCodes = offers
    .map((offer) => stegaClean(offer.planCode))
    .filter((code): code is string => Boolean(code));
  const subscribedByCode = await resolveSubscribedByCode(userId, planCodes);

  const plansByType = offers.reduce<Record<PlanType, PlanCardData[]>>(
    (acc, offer) => {
      const planCode = stegaClean(offer.planCode);
      const planType = stegaClean(offer.planType);
      if (planCode && planType) {
        acc[planType] = [
          ...acc[planType],
          toPlanCard(planCode, offer, subscribedByCode),
        ];
      }
      return acc;
    },
    { individual: [], group: [], gift: [] },
  );

  return (
    <SubscriptionLandingPage
      plans={plansByType}
      slug={slug}
      daisyChainId={stegaClean(page?.daisyChainId) ?? undefined}
      returnUrl={returnUrl}
      lowDensityContentPackages={page?.lowDensityContentPackages ?? []}
    />
  );
}

export function SubscriptionLandingPageServer(props: Props) {
  return (
    <Suspense fallback={null}>
      <SubscriptionLandingPageServerInner {...props} />
    </Suspense>
  );
}

SubscriptionLandingPageServer.displayName = "SubscriptionLandingPageServer";
