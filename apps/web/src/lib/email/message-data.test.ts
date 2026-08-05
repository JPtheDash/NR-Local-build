import { describe, expect, it } from "vitest";

import {
  buildFriendInviteMessageData,
  buildGiftDeliveryMessageData,
  buildGuestMagicLinkMessageData,
  buildPurchaseConfirmationMessageData,
} from "@/lib/email/message-data";

describe("email message data", () => {
  it("builds plan purchase confirmation data", () => {
    expect(
      buildPurchaseConfirmationMessageData({
        kind: "plan",
        invoiceNumber: "INV-1",
        subscriptionId: "sub_123",
      }),
    ).toEqual({
      kind: "plan",
      invoice_number: "INV-1",
      subscription_id: "sub_123",
    });
  });

  it("includes the gifter message in gift delivery data", () => {
    expect(
      buildGiftDeliveryMessageData({
        welcomeUrl: "https://example.com/welcome",
        message: "Happy reading!",
      }),
    ).toEqual({
      welcome_url: "https://example.com/welcome",
      welcome_page_url: "https://example.com/welcome",
      includes_sign_in_link: true,
      gifter_message: "Happy reading!",
    });
  });

  it("marks scheduled gift delivery emails as linkless sign-in", () => {
    expect(
      buildGiftDeliveryMessageData({
        welcomeUrl: "https://example.com/welcome",
        includesSignInLink: false,
      }),
    ).toEqual({
      welcome_url: "https://example.com/welcome",
      welcome_page_url: "https://example.com/welcome",
      includes_sign_in_link: false,
    });
  });

  it("builds guest magic-link data with a welcome page fallback", () => {
    expect(
      buildGuestMagicLinkMessageData({
        welcomeUrl: "https://example.com/welcome?__clerk_ticket=abc",
      }),
    ).toEqual({
      welcome_url: "https://example.com/welcome?__clerk_ticket=abc",
      welcome_page_url: "https://example.com/welcome",
    });
  });

  it("builds friend invite data for the free-access offer", () => {
    expect(
      buildFriendInviteMessageData({
        inviterEmail: "pat@example.com",
        inviterName: "Pat Reader",
        inviteUrl: "https://example.com/subscribe",
        offerTitle: "3 Months Free",
        offerDescription: "Get 3 months free access to National Review",
      }),
    ).toEqual({
      inviter_email: "pat@example.com",
      inviter_name: "Pat Reader",
      invite_url: "https://example.com/subscribe",
      offer_title: "3 Months Free",
      offer_description: "Get 3 months free access to National Review",
    });
  });
});
