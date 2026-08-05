import { clerkClient } from "@clerk/nextjs/server";
import type { Subscription } from "recurly";

import { getRecurlyAccountId } from "@/lib/identity";
import { isGiftPlanCode } from "@/lib/plans";
import { getRecurlyClient, isRecurlyConfigured } from "@/lib/recurly/client";
import { toUnixSeconds } from "@nr/shared/date";

export type WelcomeEmailKind = "gift" | "password_setup";

function isActiveGiftSubscription(subscription: Subscription): boolean {
  const planCode = subscription.plan?.code;
  if (planCode == null || !isGiftPlanCode(planCode)) {
    return false;
  }

  if (subscription.state === "active") {
    return true;
  }

  if (subscription.state === "canceled") {
    const periodEnd = toUnixSeconds(subscription.currentPeriodEndsAt);
    const now = Math.floor(Date.now() / 1000);
    return periodEnd != null && periodEnd > now;
  }

  return false;
}

async function hasActiveGiftSubscription(
  clerkUserId: string,
): Promise<boolean> {
  if (!isRecurlyConfigured()) {
    return false;
  }

  const accountId = await getRecurlyAccountId(clerkUserId);
  if (accountId == null) {
    return false;
  }

  const pager = getRecurlyClient().listAccountSubscriptions(accountId);
  for await (const subscription of pager.each()) {
    if (isActiveGiftSubscription(subscription)) {
      return true;
    }
  }

  return false;
}

async function needsGuestPasswordSetup(clerkUserId: string): Promise<boolean> {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  if (user.passwordEnabled) {
    return false;
  }

  const accountId = await getRecurlyAccountId(clerkUserId);
  return accountId != null;
}

export async function resolveWelcomeEmailKind(
  clerkUserId: string,
): Promise<WelcomeEmailKind | null> {
  if (await hasActiveGiftSubscription(clerkUserId)) {
    return "gift";
  }

  if (await needsGuestPasswordSetup(clerkUserId)) {
    return "password_setup";
  }

  return null;
}
