import { env } from "@/env";

export type TransactionalMessageKey =
  | "purchase_confirmation"
  | "guest_magic_link"
  | "gift_purchase_confirmation"
  | "gift_delivery"
  | "gift_claim"
  | "payment_failure"
  | "end_of_gift"
  | "gift_article"
  | "friend_invite";

function readMessageId(value: string | undefined): string | null {
  if (value == null || value.length === 0) {
    return null;
  }
  return value;
}

function getTransactionalMessageId(
  key: TransactionalMessageKey,
): string | null {
  switch (key) {
    case "purchase_confirmation":
      return readMessageId(
        env.CUSTOMERIO_TRANSACTIONAL_PURCHASE_CONFIRMATION_ID,
      );
    case "guest_magic_link":
      return readMessageId(env.CUSTOMERIO_TRANSACTIONAL_GUEST_MAGIC_LINK_ID);
    case "gift_purchase_confirmation":
      return readMessageId(
        env.CUSTOMERIO_TRANSACTIONAL_GIFT_PURCHASE_CONFIRMATION_ID,
      );
    case "gift_delivery":
      return readMessageId(env.CUSTOMERIO_TRANSACTIONAL_GIFT_DELIVERY_ID);
    case "gift_claim":
      return readMessageId(env.CUSTOMERIO_TRANSACTIONAL_GIFT_CLAIM_ID);
    case "payment_failure":
      return readMessageId(env.CUSTOMERIO_TRANSACTIONAL_PAYMENT_FAILURE_ID);
    case "end_of_gift":
      return readMessageId(env.CUSTOMERIO_TRANSACTIONAL_END_OF_GIFT_ID);
    case "gift_article":
      return readMessageId(env.CUSTOMERIO_TRANSACTIONAL_GIFT_ARTICLE_ID);
    case "friend_invite":
      return readMessageId(env.CUSTOMERIO_TRANSACTIONAL_FRIEND_INVITE_ID);
  }
}

export function resolveTransactionalMessageId(
  key: TransactionalMessageKey,
): string | null {
  if (env.CUSTOMERIO_API_KEY == null || env.CUSTOMERIO_API_KEY.length === 0) {
    return null;
  }

  return getTransactionalMessageId(key);
}

export function isTransactionalEmailConfigured(
  key: TransactionalMessageKey,
): boolean {
  return resolveTransactionalMessageId(key) != null;
}
