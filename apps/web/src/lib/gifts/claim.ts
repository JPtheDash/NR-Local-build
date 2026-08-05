import { clerkClient } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import type { Subscription } from "recurly";
import { z } from "zod";

import { sendGiftClaimNotificationEmail } from "@/lib/email";
import { writeLease } from "@/lib/entitlements";
import { getRecurlyAccountId, resolveUserEmail } from "@/lib/identity";
import i18nConfig from "@/lib/i18n/config";
import { isGiftPlanCode } from "@/lib/plans";
import { getRecurlyClient, isRecurlyConfigured } from "@/lib/recurly/client";
import type { ErrorCode } from "@/lib/recurly/errors";
import { toUnixSeconds } from "@nr/shared/date";

initServerI18next(i18nConfig);

export const giftClaimRequestSchema = z.object({});

export type GiftClaimSuccessResponse = {
  subscriptionId: string;
  plan: string;
  accessUntil: number;
};

type GiftClaimFailureCode = ErrorCode | "NOT_CONFIGURED";

export type GiftClaimResult =
  | { ok: true; response: GiftClaimSuccessResponse }
  | {
      ok: false;
      code: GiftClaimFailureCode;
      message: string;
      httpStatus: number;
      details?: Record<string, unknown>;
    };

type PrivateMetadata = {
  giftClaimedAt?: number;
};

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

async function findActiveGiftSubscription(
  accountId: string,
): Promise<Subscription | null> {
  const pager = getRecurlyClient().listAccountSubscriptions(accountId);
  let best: Subscription | null = null;
  let bestPeriodEnd = 0;

  for await (const subscription of pager.each()) {
    if (isActiveGiftSubscription(subscription)) {
      const periodEnd = toUnixSeconds(subscription.currentPeriodEndsAt) ?? 0;
      if (periodEnd >= bestPeriodEnd) {
        best = subscription;
        bestPeriodEnd = periodEnd;
      }
    }
  }

  return best;
}

async function isGiftAlreadyClaimed(clerkUserId: string): Promise<boolean> {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  const metadata = user.privateMetadata as PrivateMetadata;
  return metadata.giftClaimedAt != null;
}

async function sendGiftClaimNotification(input: {
  clerkUserId: string;
  recipientEmail: string;
  response: GiftClaimSuccessResponse;
}) {
  try {
    await sendGiftClaimNotificationEmail({
      recipientEmail: input.recipientEmail,
      clerkUserId: input.clerkUserId,
      plan: input.response.plan,
      accessUntil: input.response.accessUntil,
      deduplicateId: `${input.response.subscriptionId}:gift_claim`,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Gift claim email send failed", {
      clerkUserId: input.clerkUserId,
      error,
    });
  }
}

async function markGiftClaimed(clerkUserId: string): Promise<void> {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  const now = Math.floor(Date.now() / 1000);

  await client.users.updateUser(clerkUserId, {
    privateMetadata: {
      ...user.privateMetadata,
      giftClaimedAt: now,
    },
  });
}

function buildSuccessResponse(
  subscription: Subscription,
): GiftClaimSuccessResponse | null {
  const subscriptionId = subscription.id;
  const planCode = subscription.plan?.code;
  const accessUntil = toUnixSeconds(subscription.currentPeriodEndsAt);

  if (subscriptionId == null || planCode == null || accessUntil == null) {
    return null;
  }

  return { subscriptionId, plan: planCode, accessUntil };
}

export async function claimGift(clerkUserId: string): Promise<GiftClaimResult> {
  const { t } = await getT("checkout", { lng: "en" });

  if (!isRecurlyConfigured()) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
      httpStatus: 503,
    };
  }

  if (await isGiftAlreadyClaimed(clerkUserId)) {
    return {
      ok: false,
      code: "ALREADY_CLAIMED",
      message: t("errors.alreadyClaimed"),
      httpStatus: 409,
    };
  }

  const recipientEmail = await resolveUserEmail(clerkUserId);
  if (recipientEmail == null) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: t("errors.recipientEmailNotFound"),
      httpStatus: 404,
    };
  }

  const accountId = await getRecurlyAccountId(clerkUserId);
  if (accountId == null) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: t("errors.giftNotFound"),
      httpStatus: 404,
    };
  }

  const subscription = await findActiveGiftSubscription(accountId);
  const response =
    subscription == null ? null : buildSuccessResponse(subscription);
  if (response == null) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: t("errors.giftNotFound"),
      httpStatus: 404,
    };
  }

  try {
    await writeLease(clerkUserId);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("writeLease failed during gift claim", {
      clerkUserId,
      error,
    });
  }

  await markGiftClaimed(clerkUserId);

  await sendGiftClaimNotification({
    clerkUserId,
    recipientEmail,
    response,
  });

  return { ok: true, response };
}
