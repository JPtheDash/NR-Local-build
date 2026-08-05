import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockFetch = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    CUSTOMERIO_API_KEY: "app_api_key",
  },
}));

import {
  guestCustomerId,
  sendTransactionalEmail,
} from "@/lib/customerio/client";

describe("customerio client", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", mockFetch);
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("derives guest customer ids from email", () => {
    expect(guestCustomerId("user@example.com")).toBe("guest:user@example.com");
  });

  it("sends transactional emails with message data", async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 200 }));

    await sendTransactionalEmail({
      recipient: {
        email: "user@example.com",
        customerId: "user_123",
      },
      transactionalMessageId: "msg_purchase",
      messageData: {
        invoice_number: "INV-1",
      },
      deduplicateId: "idk:purchase_confirmation",
      sendAt: 1_700_000_000,
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      "https://api.customer.io/v1/send/email",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          transactional_message_id: "msg_purchase",
          to: "user@example.com",
          identifiers: {
            id: "user_123",
            email: "user@example.com",
          },
          message_data: {
            invoice_number: "INV-1",
          },
          deduplicate_id: "idk:purchase_confirmation",
          send_at: 1_700_000_000,
        }),
      }),
    );
  });

  it("throws when Customer.io rejects a send", async () => {
    mockFetch.mockResolvedValue(
      new Response("invalid message id", { status: 400 }),
    );

    await expect(
      sendTransactionalEmail({
        recipient: {
          email: "user@example.com",
          customerId: "user_123",
        },
        transactionalMessageId: "msg_invalid",
        messageData: {},
      }),
    ).rejects.toThrow("Customer.io transactional send failed (400)");
  });
});
