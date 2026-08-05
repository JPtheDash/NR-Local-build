import type { Subscription } from "recurly";

import { getRecurlyClient, recurlyCodeId } from "@/lib/recurly/client";
import { readCustomField } from "@/lib/recurly/custom-fields";

export const CONVERTS_TO_PLAN_CODE_FIELD = "converts_to_plan_code";
export const CONVERSION_EXEMPT_FIELD = "conversion_exempt";

export type EnsureConversionResult = "scheduled" | "skipped" | "conflict";

export async function ensureIntroConversionScheduled(
  subscription: Subscription,
): Promise<EnsureConversionResult> {
  const subscriptionId = subscription.id;
  const planCode = subscription.plan?.code;
  if (subscriptionId == null || planCode == null) {
    return "skipped";
  }

  // Canceled subs must never regain the change: Recurly cleared it on
  // cancellation and that absence is the correct state. active === will renew.
  if (subscription.state !== "active") {
    return "skipped";
  }

  if (
    readCustomField(subscription.customFields, CONVERSION_EXEMPT_FIELD) != null
  ) {
    return "skipped";
  }

  const plan = await getRecurlyClient().getPlan(recurlyCodeId(planCode));
  const targetPlanCode = readCustomField(
    plan.customFields,
    CONVERTS_TO_PLAN_CODE_FIELD,
  );
  if (targetPlanCode == null) {
    return "skipped";
  }

  const { pendingChange } = subscription;
  if (pendingChange != null) {
    if (pendingChange.plan?.code === targetPlanCode) {
      return "skipped";
    }
    // Recurly keeps one deferred change per subscription — writing here would
    // silently replace a change a customer or CS agent scheduled.
    // eslint-disable-next-line no-console
    console.error(
      "Intro conversion conflicts with an existing pending change; leaving the pending change in place for manual review",
      {
        subscriptionId,
        planCode,
        pendingPlanCode: pendingChange.plan?.code ?? null,
        targetPlanCode,
      },
    );
    return "conflict";
  }

  await getRecurlyClient().createSubscriptionChange(subscriptionId, {
    planCode: targetPlanCode,
    timeframe: "term_end",
  });
  return "scheduled";
}
