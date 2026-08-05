import {
  guestCustomerId,
  sendTransactionalEmail,
} from "@/lib/customerio/client";
import type { TransactionalMessageKey } from "@/lib/customerio/transactional-messages";
import { resolveTransactionalMessageId } from "@/lib/customerio/transactional-messages";
import {
  buildEndOfGiftMessageData,
  buildFriendInviteMessageData,
  buildGiftArticleMessageData,
  buildGiftClaimNotificationMessageData,
  buildGiftDeliveryMessageData,
  buildGiftPurchaseConfirmationMessageData,
  buildGuestMagicLinkMessageData,
  buildPaymentFailureMessageData,
  buildPurchaseConfirmationMessageData,
} from "@/lib/email/message-data";

function logEmailNotConfigured(
  type: string,
  payload: Record<string, unknown>,
): void {
  // eslint-disable-next-line no-console
  console.info(
    `${type} email not sent: Customer.io is not configured`,
    payload,
  );
}

function logEmailFailed(
  type: string,
  payload: Record<string, unknown>,
  error: unknown,
): void {
  // eslint-disable-next-line no-console
  console.error(`${type} email send failed`, { ...payload, error });
}

async function deliverTransactionalEmail(
  type: string,
  messageKey: TransactionalMessageKey,
  input: {
    email: string;
    customerId: string;
    messageData: Record<string, unknown>;
    deduplicateId?: string;
    sendAt?: number;
  },
): Promise<void> {
  const transactionalMessageId = resolveTransactionalMessageId(messageKey);

  if (transactionalMessageId == null) {
    logEmailNotConfigured(type, {
      email: input.email,
      customerId: input.customerId,
      messageKey,
      messageData: input.messageData,
      ...(input.deduplicateId == null
        ? {}
        : { deduplicateId: input.deduplicateId }),
      ...(input.sendAt == null ? {} : { sendAt: input.sendAt }),
    });
    return;
  }

  try {
    await sendTransactionalEmail({
      recipient: {
        email: input.email,
        customerId: input.customerId,
      },
      transactionalMessageId,
      messageData: input.messageData,
      deduplicateId: input.deduplicateId,
      sendAt: input.sendAt,
    });
  } catch (error: unknown) {
    logEmailFailed(
      type,
      { email: input.email, customerId: input.customerId },
      error,
    );
  }
}

export async function sendCheckoutPasswordSetupEmail(
  email: string,
  passwordSetupUrl: string,
  input?: { clerkUserId?: string; deduplicateId?: string },
) {
  await deliverTransactionalEmail(
    "Checkout password-setup",
    "guest_magic_link",
    {
      email,
      customerId: input?.clerkUserId ?? guestCustomerId(email),
      messageData: buildGuestMagicLinkMessageData({
        welcomeUrl: passwordSetupUrl,
      }),
      deduplicateId: input?.deduplicateId,
    },
  );
}

export async function sendPurchaseConfirmationEmail(input: {
  email: string;
  clerkUserId: string;
  kind: "plan" | "credits";
  invoiceNumber: string;
  subscriptionId?: string;
  creditsGranted?: number;
  deduplicateId: string;
}) {
  await deliverTransactionalEmail(
    "Purchase confirmation",
    "purchase_confirmation",
    {
      email: input.email,
      customerId: input.clerkUserId,
      messageData: buildPurchaseConfirmationMessageData({
        kind: input.kind,
        invoiceNumber: input.invoiceNumber,
        subscriptionId: input.subscriptionId,
        creditsGranted: input.creditsGranted,
      }),
      deduplicateId: input.deduplicateId,
    },
  );
}

export async function sendGiftPurchaseConfirmationEmail(input: {
  gifterEmail: string;
  gifterClerkUserId: string;
  recipientEmail: string;
  subscriptionId: string;
  deduplicateId: string;
}) {
  await deliverTransactionalEmail(
    "Gift purchase confirmation",
    "gift_purchase_confirmation",
    {
      email: input.gifterEmail,
      customerId: input.gifterClerkUserId,
      messageData: buildGiftPurchaseConfirmationMessageData({
        recipientEmail: input.recipientEmail,
        subscriptionId: input.subscriptionId,
      }),
      deduplicateId: input.deduplicateId,
    },
  );
}

export async function sendGiftDeliveryEmail(input: {
  recipientEmail: string;
  recipientClerkUserId: string;
  welcomeUrl: string;
  message?: string;
  deliverAt: string;
  deduplicateId?: string;
  includesSignInLink?: boolean;
}) {
  const deliverAtMs = new Date(input.deliverAt).getTime();
  const sendAt =
    deliverAtMs > Date.now() ? Math.floor(deliverAtMs / 1000) : undefined;

  await deliverTransactionalEmail("Gift delivery", "gift_delivery", {
    email: input.recipientEmail,
    customerId: input.recipientClerkUserId,
    messageData: buildGiftDeliveryMessageData({
      welcomeUrl: input.welcomeUrl,
      message: input.message,
      includesSignInLink: input.includesSignInLink ?? true,
    }),
    deduplicateId: input.deduplicateId,
    sendAt,
  });
}

export async function sendGiftClaimNotificationEmail(input: {
  recipientEmail: string;
  clerkUserId: string;
  plan: string;
  accessUntil: number;
  deduplicateId: string;
}) {
  await deliverTransactionalEmail("Gift claim", "gift_claim", {
    email: input.recipientEmail,
    customerId: input.clerkUserId,
    messageData: buildGiftClaimNotificationMessageData({
      plan: input.plan,
      accessUntil: input.accessUntil,
    }),
    deduplicateId: input.deduplicateId,
  });
}

export async function sendPaymentFailureEmail(input: {
  recipientEmail: string;
  clerkUserId: string;
  invoiceNumber: number | string;
  deduplicateId: string;
}) {
  await deliverTransactionalEmail("Payment failure", "payment_failure", {
    email: input.recipientEmail,
    customerId: input.clerkUserId,
    messageData: buildPaymentFailureMessageData({
      invoiceNumber: input.invoiceNumber,
    }),
    deduplicateId: input.deduplicateId,
  });
}

export function sendPdfBundleDownloadEmail(input: {
  recipientEmail: string;
  downloadUrl: string;
}): void {
  // Transactional email delivery is app-owned; wire to the provider when available.
  // eslint-disable-next-line no-console
  console.info("PDF bundle download email queued", input);
}

export async function sendEndOfGiftEmail(input: {
  recipientEmail: string;
  clerkUserId: string;
  planCode: string;
  deduplicateId: string;
}) {
  await deliverTransactionalEmail("End-of-gift", "end_of_gift", {
    email: input.recipientEmail,
    customerId: input.clerkUserId,
    messageData: buildEndOfGiftMessageData({ planCode: input.planCode }),
    deduplicateId: input.deduplicateId,
  });
}

export async function sendGiftArticleEmail(input: {
  recipientEmail: string;
  customerId: string;
  gifterName: string;
  articleUrl: string;
  articleTitle?: string;
  deduplicateId: string;
}) {
  await deliverTransactionalEmail("Gift article", "gift_article", {
    email: input.recipientEmail,
    customerId: input.customerId,
    messageData: buildGiftArticleMessageData({
      gifterName: input.gifterName,
      articleUrl: input.articleUrl,
      articleTitle: input.articleTitle,
    }),
    deduplicateId: input.deduplicateId,
  });
}

export async function sendFriendInviteEmail(input: {
  recipientEmail: string;
  inviterEmail: string;
  inviterName?: string;
  inviteUrl: string;
  offerTitle: string;
  offerDescription: string;
  deduplicateId: string;
}) {
  await deliverTransactionalEmail("Friend invite", "friend_invite", {
    email: input.recipientEmail,
    customerId: guestCustomerId(input.recipientEmail),
    messageData: buildFriendInviteMessageData({
      inviterEmail: input.inviterEmail,
      inviterName: input.inviterName,
      inviteUrl: input.inviteUrl,
      offerTitle: input.offerTitle,
      offerDescription: input.offerDescription,
    }),
    deduplicateId: input.deduplicateId,
  });
}
