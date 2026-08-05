import type { BillingInfo, Subscription } from "recurly";
import { errors as recurlyErrors } from "recurly";

import { mapBillingInfoToPaymentMethod } from "@/lib/billing/map-payment-method";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { getRecurlyAccountId } from "@/lib/identity";
import { getRecurlyClient } from "@/lib/recurly/client";

async function listAccountBillingInfos(
  accountId: string,
): Promise<BillingInfo[]> {
  const pager = getRecurlyClient().listBillingInfos(accountId);
  const billingInfos: BillingInfo[] = [];

  for await (const billingInfo of pager.each()) {
    billingInfos.push(billingInfo);
  }

  return billingInfos;
}

export async function getPrimaryBillingInfo(
  clerkUserId: string,
): Promise<BillingInfo | null> {
  const recurlyAccountId = await getRecurlyAccountId(clerkUserId);
  if (recurlyAccountId == null) {
    return null;
  }

  const billingInfos = await listAccountBillingInfos(recurlyAccountId);
  return (
    billingInfos.find((billingInfo) => billingInfo.primaryPaymentMethod) ??
    billingInfos[0] ??
    null
  );
}

/**
 * Billing info charged for a subscription.
 * Uses the subscription's wallet billingInfoId when set; otherwise the
 * account billing info Recurly associates with the subscription.
 */
export async function getSubscriptionBillingInfo(
  accountId: string,
  subscription: Subscription,
): Promise<BillingInfo | null> {
  const client = getRecurlyClient();
  const { billingInfoId } = subscription;

  try {
    if (billingInfoId != null && billingInfoId.length > 0) {
      return await client.getABillingInfo(accountId, billingInfoId);
    }
    return await client.getBillingInfo(accountId);
  } catch (error: unknown) {
    if (error instanceof recurlyErrors.NotFoundError) {
      return null;
    }
    throw error;
  }
}

export async function listAccountStoredPaymentMethods(
  accountId: string,
): Promise<StoredPaymentMethod[]> {
  const billingInfos = await listAccountBillingInfos(accountId);
  return billingInfos
    .map(mapBillingInfoToPaymentMethod)
    .filter((method): method is StoredPaymentMethod => method != null);
}

export async function listStoredPaymentMethods(
  clerkUserId: string,
): Promise<StoredPaymentMethod[]> {
  const recurlyAccountId = await getRecurlyAccountId(clerkUserId);
  if (recurlyAccountId == null) {
    return [];
  }

  return listAccountStoredPaymentMethods(recurlyAccountId);
}
