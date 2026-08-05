import type { Invoice, LineItem, Subscription } from "recurly";
import { z } from "zod";

import { sendEndOfGiftEmail, sendPaymentFailureEmail } from "@/lib/email";
import { writeLease } from "@/lib/entitlements";
import {
  resolveClerkUserIdFromRecurlyAccountId,
  resolveUserEmail,
} from "@/lib/identity";
import { getMeterStore } from "@/lib/meter-store";
import {
  PDF_BUNDLE_ID_CUSTOM_FIELD,
  PDF_BUNDLE_ITEM_CODE,
} from "@/lib/pdf-bundle/constants";
import { dbStore } from "@/lib/db/store";
import { isGiftPlanCode, packSize } from "@/lib/plans";
import { getRecurlyClient, recurlyCodeId } from "@/lib/recurly/client";
import { ensureIntroConversionScheduled } from "@/lib/recurly/intro-conversion";

export const recurlyWebhookPayloadSchema = z.looseObject({
  id: z.string().optional(),
  object_type: z.string().optional(),
  event_type: z.string().optional(),
  event_time: z.string().optional(),
  uuid: z.string().optional(),
  invoice_number: z.union([z.number(), z.string()]).optional(),
  account_code: z.string().optional(),
});

export type RecurlyWebhookPayload = z.infer<typeof recurlyWebhookPayloadSchema>;

export type RecurlyWebhookResult =
  | { status: "ok" }
  | { status: "ignored" }
  | { status: "unresolvable" }
  | { status: "error" };

const SUBSCRIPTION_EVENT_TYPES = new Set([
  "created",
  "updated",
  "renewed",
  "canceled",
  "expired",
  "reactivated",
  "paused",
  "resumed",
]);

const DUNNING_CHARGE_INVOICE_EVENT_TYPES = new Set(["past_due", "failed"]);

export type WebhookEventKind =
  "subscription" | "paid_charge_invoice" | "dunning" | "unknown";

function recurlySubscriptionIdFromUuid(uuid: string): string {
  return `uuid-${uuid}`;
}

function recurlyInvoiceIdFromNumber(invoiceNumber: number | string): string {
  return `number-${invoiceNumber}`;
}

export function classifyWebhookEvent(
  payload: RecurlyWebhookPayload,
): WebhookEventKind {
  const objectType = payload.object_type;
  const eventType = payload.event_type;

  if (
    objectType === "subscription" &&
    eventType != null &&
    SUBSCRIPTION_EVENT_TYPES.has(eventType)
  ) {
    return "subscription";
  }

  if (objectType === "account" && eventType === "reactivated") {
    return "subscription";
  }

  if (objectType === "charge_invoice" && eventType === "paid") {
    return "paid_charge_invoice";
  }

  if (
    objectType === "dunning_event" ||
    (objectType === "charge_invoice" &&
      eventType != null &&
      DUNNING_CHARGE_INVOICE_EVENT_TYPES.has(eventType))
  ) {
    return "dunning";
  }

  return "unknown";
}

async function sendEndOfGiftNotification(input: {
  clerkUserId: string;
  planCode: string;
  recipientEmail: string | null | undefined;
  webhookId: string | undefined;
  subscriptionUuid: string | undefined;
}): Promise<void> {
  try {
    const recipientEmail = await resolveUserEmail(
      input.clerkUserId,
      input.recipientEmail,
    );
    if (recipientEmail == null) {
      // eslint-disable-next-line no-console
      console.error("End-of-gift email skipped: recipient email unavailable", {
        clerkUserId: input.clerkUserId,
        planCode: input.planCode,
      });
      return;
    }

    const dedupeSuffix =
      input.subscriptionUuid ?? input.webhookId ?? input.planCode;

    await sendEndOfGiftEmail({
      recipientEmail,
      clerkUserId: input.clerkUserId,
      planCode: input.planCode,
      deduplicateId: `${dedupeSuffix}:end_of_gift`,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("End-of-gift email send failed", {
      clerkUserId: input.clerkUserId,
      planCode: input.planCode,
      error,
    });
  }
}

async function syncLeaseForClerkUser(clerkUserId: string): Promise<void> {
  await writeLease(clerkUserId);
}

async function resolveSubscriptionAccountId(
  payload: RecurlyWebhookPayload,
): Promise<{ accountId: string | null; subscription: Subscription | null }> {
  if (payload.object_type === "account" && payload.account_code != null) {
    return {
      accountId: recurlyCodeId(payload.account_code),
      subscription: null,
    };
  }

  if (payload.uuid == null) {
    return { accountId: null, subscription: null };
  }

  const subscription = await getRecurlyClient().getSubscription(
    recurlySubscriptionIdFromUuid(payload.uuid),
  );

  return {
    accountId: subscription.account?.id ?? null,
    subscription,
  };
}

async function maybeSendEndOfGiftEmail(input: {
  payload: RecurlyWebhookPayload;
  clerkUserId: string;
  subscription: Subscription | null;
}) {
  const planCode = input.subscription?.plan?.code;
  if (
    input.payload.object_type !== "subscription" ||
    input.payload.event_type !== "expired" ||
    planCode == null ||
    !isGiftPlanCode(planCode)
  ) {
    return;
  }

  await sendEndOfGiftNotification({
    clerkUserId: input.clerkUserId,
    planCode,
    recipientEmail: input.subscription?.account?.email,
    webhookId: input.payload.id,
    subscriptionUuid: input.payload.uuid,
  });
}

async function handleSubscriptionWebhook(
  payload: RecurlyWebhookPayload,
): Promise<RecurlyWebhookResult> {
  const { accountId, subscription } =
    await resolveSubscriptionAccountId(payload);

  if (accountId == null) {
    // eslint-disable-next-line no-console
    console.error(
      "Recurly webhook subscription event missing account reference",
      {
        webhookId: payload.id,
        objectType: payload.object_type,
        eventType: payload.event_type,
      },
    );
    return { status: "unresolvable" };
  }

  const clerkUserId = await resolveClerkUserIdFromRecurlyAccountId(accountId);
  if (clerkUserId == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly webhook could not resolve Clerk user", {
      webhookId: payload.id,
      accountId,
      objectType: payload.object_type,
      eventType: payload.event_type,
    });
    return { status: "unresolvable" };
  }

  await syncLeaseForClerkUser(clerkUserId);

  // Backstop for the inline scheduling in subscribeCheckout. A throw here
  // propagates to a 500 so Recurly redelivers the webhook; lease sync above is
  // idempotent, so re-running it on retry is safe. subscription is null for
  // account-reactivated events — the subscription's own events cover those.
  if (subscription != null) {
    const conversionResult = await ensureIntroConversionScheduled(subscription);
    if (conversionResult === "scheduled" && payload.event_type === "renewed") {
      // eslint-disable-next-line no-console
      console.error(
        "Intro plan subscription renewed without conversion; the intro fee was re-billed and needs a manual refund",
        {
          webhookId: payload.id,
          subscriptionId: subscription.id,
          subscriptionUuid: payload.uuid,
          planCode: subscription.plan?.code,
          activeInvoiceId: subscription.activeInvoiceId,
          clerkUserId,
        },
      );
    }
  }

  await maybeSendEndOfGiftEmail({ payload, clerkUserId, subscription });

  return { status: "ok" };
}

async function listInvoiceLineItems(invoice: Invoice): Promise<LineItem[]> {
  if (invoice.id == null) {
    return invoice.lineItems ?? [];
  }

  if (invoice.hasMoreLineItems !== true) {
    return invoice.lineItems ?? [];
  }

  const pager = getRecurlyClient().listInvoiceLineItems(invoice.id);
  const lineItems: LineItem[] = [];
  for await (const lineItem of pager.each()) {
    lineItems.push(lineItem);
  }
  return lineItems;
}

async function handlePaidChargeInvoiceWebhook(
  payload: RecurlyWebhookPayload,
): Promise<RecurlyWebhookResult> {
  if (payload.invoice_number == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly paid invoice webhook missing invoice_number", {
      webhookId: payload.id,
    });
    return { status: "unresolvable" };
  }

  const invoice = await getRecurlyClient().getInvoice(
    recurlyInvoiceIdFromNumber(payload.invoice_number),
  );
  const accountId = invoice.account?.id;
  if (accountId == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly paid invoice webhook missing account", {
      webhookId: payload.id,
      invoiceNumber: payload.invoice_number,
    });
    return { status: "unresolvable" };
  }

  const clerkUserId = await resolveClerkUserIdFromRecurlyAccountId(accountId);
  if (clerkUserId == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly paid invoice webhook could not resolve Clerk user", {
      webhookId: payload.id,
      accountId,
      invoiceNumber: payload.invoice_number,
    });
    return { status: "unresolvable" };
  }

  const invoiceId = invoice.id;
  if (invoiceId == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly paid invoice webhook missing invoice id", {
      webhookId: payload.id,
      invoiceNumber: payload.invoice_number,
    });
    return { status: "unresolvable" };
  }

  const lineItems = await listInvoiceLineItems(invoice);
  const creditPacks = lineItems.flatMap((lineItem) => {
    const { itemCode } = lineItem;
    if (itemCode == null) {
      return [];
    }

    const amount = packSize(itemCode);
    if (amount == null) {
      return [];
    }

    return [{ itemCode, amount }];
  });

  const pdfBundleIds = lineItems.flatMap((lineItem) => {
    if (lineItem.itemCode !== PDF_BUNDLE_ITEM_CODE) {
      return [];
    }
    const bundleId = (lineItem.customFields ?? []).find(
      (field) => field.name === PDF_BUNDLE_ID_CUSTOM_FIELD,
    )?.value;

    if (bundleId == null) {
      // eslint-disable-next-line no-console
      console.error(
        "Recurly pdf bundle line item is missing its bundle id custom field",
        {
          webhookId: payload.id,
          clerkUserId,
          invoiceId,
          lineItemId: lineItem.id,
        },
      );
      return [];
    }
    return [bundleId];
  });

  if (creditPacks.length === 0 && pdfBundleIds.length === 0) {
    return { status: "ignored" };
  }

  for (const creditPack of creditPacks) {
    await getMeterStore().grantCredits(
      clerkUserId,
      creditPack.amount,
      `${invoiceId}:${creditPack.itemCode}`,
    );
  }

  for (const bundleId of pdfBundleIds) {
    await fulfillPdfBundleFromWebhook(
      bundleId,
      clerkUserId,
      invoiceId,
      invoice?.closedAt ?? null,
      payload,
    );
  }

  return { status: "ok" };
}

async function sendPaymentFailureNotification(input: {
  clerkUserId: string;
  invoiceNumber: number | string;
  fallbackEmail: string | null | undefined;
  webhookId: string | undefined;
}) {
  try {
    const recipientEmail = await resolveUserEmail(
      input.clerkUserId,
      input.fallbackEmail,
    );
    if (recipientEmail == null) {
      // eslint-disable-next-line no-console
      console.error(
        "Payment failure email skipped: recipient email unavailable",
        {
          clerkUserId: input.clerkUserId,
          invoiceNumber: input.invoiceNumber,
        },
      );
      return;
    }

    await sendPaymentFailureEmail({
      recipientEmail,
      clerkUserId: input.clerkUserId,
      invoiceNumber: input.invoiceNumber,
      deduplicateId: `${input.webhookId ?? input.invoiceNumber}:payment_failure`,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Payment failure email send failed", {
      clerkUserId: input.clerkUserId,
      invoiceNumber: input.invoiceNumber,
      error,
    });
  }
}

// Backstop for the synchronous fulfillment in subscribeCheckout: promotes the
// exact pending bundle named by the line item's custom field. finalizeBundle
// dedupes on invoiceId, so a bundle already fulfilled in-line is a no-op here.
async function fulfillPdfBundleFromWebhook(
  bundleId: string,
  clerkUserId: string,
  invoiceId: string,
  invoiceClosedAt: Date | null,
  payload: RecurlyWebhookPayload,
) {
  if (await dbStore.pdfBundles.isInvoiceFulfilled(invoiceId)) {
    return;
  }

  const pending = await dbStore.pdfBundles.getPendingById(bundleId);
  if (pending == null) {
    // eslint-disable-next-line no-console
    console.error(
      "Recurly paid invoice names a pdf bundle with no pending record",
      { webhookId: payload.id, bundleId, clerkUserId, invoiceId },
    );
    return;
  }

  if (pending.clerkUserId !== clerkUserId) {
    // eslint-disable-next-line no-console
    console.error(
      "Recurly pdf bundle invoice does not match the bundle owner",
      {
        webhookId: payload.id,
        bundleId,
        clerkUserId,
        invoiceId,
      },
    );
    return;
  }

  await dbStore.pdfBundles.finalize({
    bundleId: pending.bundleId,
    clerkUserId,
    articleIds: pending.articleIds,
    recommId: pending.recommId,
    invoiceId,
    purchasedAt: invoiceClosedAt?.toISOString() ?? new Date().toISOString(),
  });
}

async function handleDunningWebhook(
  payload: RecurlyWebhookPayload,
): Promise<RecurlyWebhookResult> {
  if (payload.invoice_number == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly dunning webhook missing invoice_number", {
      webhookId: payload.id,
      objectType: payload.object_type,
      eventType: payload.event_type,
    });
    return { status: "unresolvable" };
  }

  const invoiceNumber = payload.invoice_number;

  const invoice = await getRecurlyClient().getInvoice(
    recurlyInvoiceIdFromNumber(invoiceNumber),
  );
  const accountId = invoice.account?.id;
  if (accountId == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly dunning webhook missing account", {
      webhookId: payload.id,
      invoiceNumber: payload.invoice_number,
    });
    return { status: "unresolvable" };
  }

  const clerkUserId = await resolveClerkUserIdFromRecurlyAccountId(accountId);
  if (clerkUserId == null) {
    // eslint-disable-next-line no-console
    console.error("Recurly dunning webhook could not resolve Clerk user", {
      webhookId: payload.id,
      accountId,
      invoiceNumber: payload.invoice_number,
    });
    return { status: "unresolvable" };
  }

  await syncLeaseForClerkUser(clerkUserId);

  await sendPaymentFailureNotification({
    clerkUserId,
    invoiceNumber,
    fallbackEmail: invoice.account?.email,
    webhookId: payload.id,
  });

  return { status: "ok" };
}

export async function handleRecurlyWebhook(
  payload: RecurlyWebhookPayload,
): Promise<RecurlyWebhookResult> {
  const eventKind = classifyWebhookEvent(payload);

  if (eventKind === "unknown") {
    // eslint-disable-next-line no-console
    console.info("Recurly webhook ignored", {
      webhookId: payload.id,
      objectType: payload.object_type,
      eventType: payload.event_type,
    });
    return { status: "ignored" };
  }

  try {
    if (eventKind === "subscription") {
      return await handleSubscriptionWebhook(payload);
    }

    if (eventKind === "paid_charge_invoice") {
      return await handlePaidChargeInvoiceWebhook(payload);
    }

    return await handleDunningWebhook(payload);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Recurly webhook handler failed", {
      webhookId: payload.id,
      objectType: payload.object_type,
      eventType: payload.event_type,
      error,
    });
    return { status: "error" };
  }
}
