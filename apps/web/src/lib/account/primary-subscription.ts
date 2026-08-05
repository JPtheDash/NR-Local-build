import type { Subscription } from "recurly";

import { isGiftPlanCode } from "@/lib/plans";
import { getRecurlyClient, isRecurlyConfigured } from "@/lib/recurly/client";
import { toUnixSeconds } from "@nr/shared/date";

export type SubscriptionStatus = "active" | "canceled" | "expired";

export function resolveSubscriptionStatus(
  subscription: Subscription,
  now: number,
): SubscriptionStatus | null {
  const periodEnd = toUnixSeconds(subscription.currentPeriodEndsAt);
  if (periodEnd == null || periodEnd <= now) {
    return subscription.state === "expired" ? "expired" : null;
  }

  switch (subscription.state) {
    case "active":
      return "active";
    case "canceled":
      return "canceled";
    default:
      return null;
  }
}

async function listLiveSubscriptions(
  accountId: string,
): Promise<Subscription[]> {
  const pager = getRecurlyClient().listAccountSubscriptions(accountId, {
    params: { state: "live" },
  });
  const subscriptions: Subscription[] = [];

  const now = Math.floor(Date.now() / 1000);

  for await (const subscription of pager.each()) {
    const status = resolveSubscriptionStatus(subscription, now);

    if (status === "active") {
      subscriptions.push(subscription);
    }
  }

  return subscriptions;
}

function pickPrimarySubscription(
  subscriptions: readonly Subscription[],
): Subscription | null {
  for (const subscription of subscriptions) {
    const planCode = subscription.plan?.code;
    if (planCode != null && !isGiftPlanCode(planCode)) {
      return subscription;
    }
  }

  return subscriptions.length > 0 ? subscriptions[0] : null;
}

async function resolveLiveSubscriptions(
  accountId: string,
): Promise<Subscription[] | null> {
  if (!isRecurlyConfigured()) {
    return null;
  }

  const subscriptions = await listLiveSubscriptions(accountId);
  return subscriptions;
}

/** Resolve the signed-in user's primary live Recurly subscription. */
export async function resolvePrimaryLiveSubscription(
  accountId: string,
): Promise<Subscription | null> {
  const subscriptions = await resolveLiveSubscriptions(accountId);
  if (subscriptions == null) {
    return null;
  }

  const primary = pickPrimarySubscription(subscriptions);
  if (primary == null) {
    return null;
  }

  return primary;
}

/** Resolve a live Recurly subscription owned by the signed-in user. */
export async function resolveLiveSubscription(
  accountId: string,
  subscriptionId: string,
): Promise<Subscription | null> {
  const subscriptions = await resolveLiveSubscriptions(accountId);
  if (subscriptions == null) {
    return null;
  }

  const subscription =
    subscriptions.find(({ id }) => id === subscriptionId) ?? null;
  if (subscription == null) {
    return null;
  }

  return subscription;
}
