import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TransactionalMessageKey } from "@/lib/customerio/transactional-messages";

const MESSAGE_IDS: Record<TransactionalMessageKey, string> = {
  purchase_confirmation: "msg_purchase",
  guest_magic_link: "msg_guest",
  gift_purchase_confirmation: "msg_gift_purchase",
  gift_delivery: "msg_gift_delivery",
  gift_claim: "msg_gift_claim",
  payment_failure: "msg_payment_failure",
  end_of_gift: "msg_end_of_gift",
  gift_article: "msg_gift_article",
  friend_invite: "msg_friend_invite",
};

const mockResolveTransactionalMessageId = vi.hoisted(() => vi.fn());
const mockSendTransactionalEmail = vi.hoisted(() => vi.fn());

vi.mock("@/lib/customerio/client", () => ({
  guestCustomerId: (email: string) => `guest:${email}`,
  sendTransactionalEmail: mockSendTransactionalEmail,
}));

vi.mock("@/lib/customerio/transactional-messages", () => ({
  resolveTransactionalMessageId: mockResolveTransactionalMessageId,
}));

import {
  sendCheckoutPasswordSetupEmail,
  sendGiftDeliveryEmail,
  sendPurchaseConfirmationEmail,
} from "@/lib/email";

function messageIdForKey(key: TransactionalMessageKey): string {
  switch (key) {
    case "purchase_confirmation":
      return MESSAGE_IDS.purchase_confirmation;
    case "guest_magic_link":
      return MESSAGE_IDS.guest_magic_link;
    case "gift_purchase_confirmation":
      return MESSAGE_IDS.gift_purchase_confirmation;
    case "gift_delivery":
      return MESSAGE_IDS.gift_delivery;
    case "gift_claim":
      return MESSAGE_IDS.gift_claim;
    case "payment_failure":
      return MESSAGE_IDS.payment_failure;
    case "end_of_gift":
      return MESSAGE_IDS.end_of_gift;
    case "gift_article":
      return MESSAGE_IDS.gift_article;
    case "friend_invite":
      return MESSAGE_IDS.friend_invite;
  }
}

describe("email", () => {
  beforeEach(() => {
    mockResolveTransactionalMessageId.mockReset();
    mockSendTransactionalEmail.mockReset();
    mockSendTransactionalEmail.mockImplementation(() => Promise.resolve());
    mockResolveTransactionalMessageId.mockImplementation(messageIdForKey);
  });

  it("logs when Customer.io is not configured", async () => {
    mockResolveTransactionalMessageId.mockReturnValue(null);
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    await sendPurchaseConfirmationEmail({
      email: "user@example.com",
      clerkUserId: "user_123",
      kind: "plan",
      invoiceNumber: "INV-1",
      deduplicateId: "idk:purchase_confirmation",
    });

    expect(mockSendTransactionalEmail).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "Purchase confirmation email not sent: Customer.io is not configured",
      expect.objectContaining({
        email: "user@example.com",
        messageKey: "purchase_confirmation",
        messageData: {
          kind: "plan",
          invoice_number: "INV-1",
        },
      }),
    );
  });

  it("sends purchase confirmation through Customer.io when configured", async () => {
    mockResolveTransactionalMessageId.mockImplementation(messageIdForKey);

    await sendPurchaseConfirmationEmail({
      email: "user@example.com",
      clerkUserId: "user_123",
      kind: "plan",
      invoiceNumber: "INV-1",
      subscriptionId: "sub_123",
      deduplicateId: "idk:purchase_confirmation",
    });

    expect(mockSendTransactionalEmail).toHaveBeenCalledWith({
      recipient: {
        email: "user@example.com",
        customerId: "user_123",
      },
      transactionalMessageId: "msg_purchase",
      messageData: {
        kind: "plan",
        invoice_number: "INV-1",
        subscription_id: "sub_123",
      },
      deduplicateId: "idk:purchase_confirmation",
    });
  });

  it("schedules gift delivery emails through Customer.io send_at", async () => {
    mockResolveTransactionalMessageId.mockImplementation(messageIdForKey);
    const deliverAt = "2099-01-01T12:00:00.000Z";

    await sendGiftDeliveryEmail({
      recipientEmail: "recipient@example.com",
      recipientClerkUserId: "user_recipient",
      welcomeUrl: "https://example.com/welcome?__clerk_ticket=abc",
      message: "Enjoy!",
      deliverAt,
      deduplicateId: "idk:gift_delivery",
    });

    await vi.waitFor(() => {
      expect(mockSendTransactionalEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          transactionalMessageId: "msg_gift_delivery",
          messageData: expect.objectContaining({
            gifter_message: "Enjoy!",
          }) as Record<string, unknown>,
          sendAt: Math.floor(new Date(deliverAt).getTime() / 1000),
        }),
      );
    });
  });

  it("maps guest magic-link emails to guest customer ids", async () => {
    mockResolveTransactionalMessageId.mockImplementation(messageIdForKey);

    await sendCheckoutPasswordSetupEmail(
      "guest@example.com",
      "https://example.com/welcome",
      {
        deduplicateId: "idk:guest_magic_link",
      },
    );

    expect(mockSendTransactionalEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        recipient: {
          email: "guest@example.com",
          customerId: "guest:guest@example.com",
        },
        transactionalMessageId: "msg_guest",
        messageData: {
          welcome_url: "https://example.com/welcome",
          welcome_page_url: "https://example.com/welcome",
        },
      }),
    );
  });
});
