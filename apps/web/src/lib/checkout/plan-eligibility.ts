import { getRecurlyAccountId } from "@/lib/identity";
import { getRecurlyClient, isRecurlyConfigured } from "@/lib/recurly/client";

function listLiveSubscriptions(accountId: string) {
  return getRecurlyClient().listAccountSubscriptions(accountId, {
    params: { state: "live" },
  });
}

/**
 * Returns plan codes for the user's live Recurly subscriptions.
 * "live" covers active, canceled-but-in-period, future, and in-trial.
 */
export async function getLivePlanCodes(
  clerkUserId: string,
): Promise<ReadonlySet<string>> {
  if (!isRecurlyConfigured()) {
    return new Set();
  }

  const accountId = await getRecurlyAccountId(clerkUserId);
  if (accountId == null) {
    return new Set();
  }

  const planCodes = new Set<string>();
  const pager = listLiveSubscriptions(accountId);

  for await (const subscription of pager.each()) {
    const planCode = subscription.plan?.code;
    if (planCode != null) {
      planCodes.add(planCode);
    }
  }

  return planCodes;
}

/**
 * True when the user already holds a live subscription for this exact plan code.
 */
export async function hasExactLiveSubscription(
  clerkUserId: string,
  planCode: string,
): Promise<boolean> {
  const livePlanCodes = await getLivePlanCodes(clerkUserId);
  return livePlanCodes.has(planCode);
}

/**
 * Resolves several plan codes against the user's live subscriptions with a
 * single Recurly lookup, returning a map of plan code to whether the user
 * already holds a live subscription for that exact plan.
 */
export async function getExactLiveSubscriptionMap(
  clerkUserId: string,
  planCodes: string[],
): Promise<Map<string, boolean>> {
  const livePlanCodes = await getLivePlanCodes(clerkUserId);
  return new Map(planCodes.map((code) => [code, livePlanCodes.has(code)]));
}
