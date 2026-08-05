import { describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: {
    CUSTOMERIO_API_KEY: "app_api_key",
    CUSTOMERIO_TRANSACTIONAL_PURCHASE_CONFIRMATION_ID: "msg_purchase",
    CUSTOMERIO_TRANSACTIONAL_GUEST_MAGIC_LINK_ID: "msg_guest",
    CUSTOMERIO_TRANSACTIONAL_GIFT_PURCHASE_CONFIRMATION_ID: "msg_gift_purchase",
    CUSTOMERIO_TRANSACTIONAL_GIFT_DELIVERY_ID: "msg_gift_delivery",
    CUSTOMERIO_TRANSACTIONAL_GIFT_CLAIM_ID: "msg_gift_claim",
    CUSTOMERIO_TRANSACTIONAL_PAYMENT_FAILURE_ID: "msg_payment_failure",
    CUSTOMERIO_TRANSACTIONAL_END_OF_GIFT_ID: "msg_end_of_gift",
    CUSTOMERIO_TRANSACTIONAL_GIFT_ARTICLE_ID: "msg_gift_article",
  },
}));

import {
  isTransactionalEmailConfigured,
  resolveTransactionalMessageId,
} from "@/lib/customerio/transactional-messages";

describe("transactional messages", () => {
  it("resolves configured message ids", () => {
    expect(resolveTransactionalMessageId("purchase_confirmation")).toBe(
      "msg_purchase",
    );
    expect(resolveTransactionalMessageId("end_of_gift")).toBe(
      "msg_end_of_gift",
    );
    expect(resolveTransactionalMessageId("gift_article")).toBe(
      "msg_gift_article",
    );
  });

  it("reports configured when api key and message id are present", () => {
    expect(isTransactionalEmailConfigured("purchase_confirmation")).toBe(true);
  });
});
