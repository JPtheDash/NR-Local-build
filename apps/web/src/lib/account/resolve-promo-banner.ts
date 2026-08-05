import type { Entitlement } from "@/lib/entitlements";
import {
  hasGrantedEntitlementCode,
  normalizeEntitlementCodeSet,
} from "@/lib/entitlements";
import type { ACCOUNT_DASHBOARD_QUERY_RESULT } from "@nr/sanity/types";

export type PromoBannerAudience = "nonSubscribers" | "subscribers" | "all";

export type PromoBannerCandidate = NonNullable<
  NonNullable<ACCOUNT_DASHBOARD_QUERY_RESULT>["promoBanner"]
>[number];

export type UserSubscriptionContext = Readonly<{
  isSubscriber: boolean;
  ents: string;
}>;

function matchesSubscriberAccessLevel(
  banner: PromoBannerCandidate,
  context: UserSubscriptionContext,
): boolean {
  const code = banner.accessLevel?.entitlementCode;
  if (code == null || code.length === 0) {
    return context.isSubscriber;
  }

  return hasGrantedEntitlementCode(context.ents, code);
}

function matchesPromoBannerAudience(
  banner: PromoBannerCandidate,
  context: UserSubscriptionContext,
): boolean {
  switch (banner.audience) {
    case "all":
      return true;
    case "subscribers":
      return matchesSubscriberAccessLevel(banner, context);
    case "nonSubscribers":
      return !context.isSubscriber;
    default:
      return false;
  }
}

/** Returns the first enabled banner that matches the user's subscription context. */
export function selectPromoBanner(
  banners: readonly PromoBannerCandidate[],
  context: UserSubscriptionContext,
): PromoBannerCandidate | null {
  return (
    banners.find((banner) => matchesPromoBannerAudience(banner, context)) ??
    null
  );
}

export function buildUserSubscriptionContext(
  entitlements: Record<string, Entitlement>,
  now: number,
): UserSubscriptionContext {
  const ents = normalizeEntitlementCodeSet(entitlements, now);
  return {
    isSubscriber: ents !== "none",
    ents,
  };
}
