import type { Subscription } from "recurly";

import { readCustomField } from "@/lib/recurly/custom-fields";
import {
  CONVERSION_EXEMPT_FIELD,
  ensureIntroConversionScheduled,
} from "@/lib/recurly/intro-conversion";

const RENEWAL_ALERT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export type ReconcileSubscriptionOutcome =
  "scheduled" | "skipped" | "alerted" | "conflict";

function renewsWithinAlertWindow(subscription: Subscription): boolean {
  const endsAt = subscription.currentPeriodEndsAt;
  return (
    endsAt != null && endsAt.getTime() - Date.now() <= RENEWAL_ALERT_WINDOW_MS
  );
}

// Errors propagate: the message-inbox drain retries with backoff and
// dead-letters after max attempts, which replaces inline alert counting.
export async function reconcileSubscription(
  subscription: Subscription,
  targetPlanCode: string,
): Promise<ReconcileSubscriptionOutcome> {
  const result = await ensureIntroConversionScheduled(subscription);
  if (result === "scheduled") {
    return "scheduled";
  }

  // The helper already alerted on the conflicting pending change; returning
  // here keeps the near-renewal alert from misreporting it as "no conversion".
  if (result === "conflict") {
    return "conflict";
  }

  const exempt =
    readCustomField(subscription.customFields, CONVERSION_EXEMPT_FIELD) != null;
  const changePresent =
    subscription.pendingChange?.plan?.code === targetPlanCode;
  if (!exempt && !changePresent && renewsWithinAlertWindow(subscription)) {
    // eslint-disable-next-line no-console
    console.error(
      "Intro plan subscription is near renewal with no scheduled conversion; it is about to re-bill the intro fee",
      {
        subscriptionId: subscription.id,
        planCode: subscription.plan?.code,
        targetPlanCode,
        currentPeriodEndsAt: subscription.currentPeriodEndsAt,
      },
    );
    return "alerted";
  }

  return "skipped";
}
