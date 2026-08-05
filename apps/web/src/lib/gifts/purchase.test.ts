import { beforeEach, describe, expect, it, vi } from "vitest";

const mockVerifyCheckoutSession = vi.hoisted(() => vi.fn());
const mockLookupEmailExists = vi.hoisted(() => vi.fn());
const mockCreatePurchase = vi.hoisted(() => vi.fn());
const mockBuildPurchaseBody = vi.hoisted(() => vi.fn());
const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
const mockClerkClient = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

vi.mock("@/lib/checkout-session", () => ({
  verifyCheckoutSession: mockVerifyCheckoutSession,
}));

vi.mock("@/lib/checkout/lookup-email", () => ({
  lookupEmailExists: mockLookupEmailExists,
}));

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
}));

vi.mock("@/lib/recurly/purchase", () => ({
  buildPurchaseBody: mockBuildPurchaseBody,
  createPurchase: mockCreatePurchase,
}));

import * as checkoutResume from "@/lib/checkout/resume";
import * as email from "@/lib/email";
import * as entitlements from "@/lib/entitlements";
import { purchaseGift } from "@/lib/gifts/purchase";
import * as identity from "@/lib/identity";
import * as recurlyErrors from "@/lib/recurly/errors";

const giftClaims = {
  sid: "session_123",
  typ: "checkout" as const,
  kind: "gift" as const,
  giftPlanCode: "nr-gift-monthly",
  currency: "USD" as const,
  totalCents: 999,
  idk: "idk_123",
  iat: 1,
  exp: 9999999999,
};

const baseRequest = {
  payment: { type: "token" as const, tokenId: "tok_123" },
  email: "gifter@example.com",
  recipient: { email: "recipient@example.com", name: "Gift Recipient" },
  message: "Enjoy NR+!",
};

function mockAuthenticatedRecipientFlow(): void {
  mockClerkClient.mockResolvedValue({
    users: {
      createUser: vi.fn().mockResolvedValue({ id: "user_recipient" }),
      getUserList: vi.fn().mockResolvedValue({ data: [] }),
      getUser: vi.fn().mockResolvedValue({
        primaryEmailAddress: { emailAddress: "gifter@example.com" },
      }),
    },
    signInTokens: {
      createSignInToken: vi.fn().mockResolvedValue({ token: "ticket_123" }),
    },
  });
}

function mockGuestGifterFlow({
  existingRecipient = false,
}: {
  existingRecipient?: boolean;
} = {}): ReturnType<typeof vi.fn> {
  const createUser = vi
    .fn()
    .mockResolvedValueOnce({ id: "user_gifter" })
    .mockResolvedValueOnce({ id: "user_recipient" });
  const getUserList = vi
    .fn()
    .mockImplementation(({ emailAddress }: { emailAddress: string[] }) => {
      if (existingRecipient && emailAddress[0] === "recipient@example.com") {
        return Promise.resolve({ data: [{ id: "user_recipient" }] });
      }
      return Promise.resolve({ data: [] });
    });

  mockClerkClient.mockResolvedValue({
    users: {
      createUser,
      getUserList,
      getUser: vi.fn().mockResolvedValue({
        primaryEmailAddress: { emailAddress: "gifter@example.com" },
      }),
    },
    signInTokens: {
      createSignInToken: vi.fn().mockResolvedValue({ token: "ticket_123" }),
    },
  });

  return createUser;
}

beforeEach(() => {
  vi.restoreAllMocks();
  mockIsRecurlyConfigured.mockReturnValue(true);
  mockVerifyCheckoutSession.mockReturnValue(giftClaims);
  mockLookupEmailExists.mockResolvedValue(false);
  vi.spyOn(identity, "resolvePurchaseAccountRef").mockResolvedValue({
    type: "clerk_user",
    clerkUserId: "user_recipient",
    email: "recipient@example.com",
  });
  mockBuildPurchaseBody.mockReturnValue({ currency: "USD" });
  mockCreatePurchase.mockResolvedValue({
    chargeInvoice: {
      id: "inv_123",
      subscriptionIds: ["sub_123"],
    },
  });
  vi.spyOn(entitlements, "writeLease").mockResolvedValue({
    ents: {},
    syncedAt: 0,
  });
  vi.spyOn(checkoutResume, "clearCheckoutResume").mockResolvedValue(void 0);
  vi.spyOn(email, "sendGiftDeliveryEmail");
});

describe("purchaseGift", () => {
  it("returns SESSION_INVALID when the checkout cookie is not a gift session", async () => {
    mockVerifyCheckoutSession.mockReturnValue({
      ...giftClaims,
      kind: "plan",
      planCode: "nr-monthly",
    });

    const result = await purchaseGift(baseRequest, null, "session-token");

    expect(result).toEqual({
      ok: false,
      code: "SESSION_INVALID",
      message: "Checkout session is missing or expired.",
      httpStatus: 401,
    });
  });

  it("returns EMAIL_EXISTS for guest gifters with an existing account email", async () => {
    mockLookupEmailExists.mockResolvedValue(true);

    const result = await purchaseGift(baseRequest, null, "session-token");

    expect(result).toEqual({
      ok: false,
      code: "EMAIL_EXISTS",
      message: "An account already exists for this email. Sign in to continue.",
      httpStatus: 409,
    });
  });

  it("creates the subscription on the recipient account and returns gift details", async () => {
    mockAuthenticatedRecipientFlow();

    const result = await purchaseGift(
      baseRequest,
      "user_gifter_auth",
      "session-token",
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.response).toEqual({
      giftId: "inv_123",
      recipientEmail: "recipient@example.com",
      deliverAt: expect.any(String) as string,
      subscriptionId: "sub_123",
      planCode: "nr-gift-monthly",
    });
    expect(mockBuildPurchaseBody).toHaveBeenCalledWith(
      expect.objectContaining({
        claims: giftClaims,
        account: {
          type: "clerk_user",
          clerkUserId: "user_recipient",
          email: "recipient@example.com",
        },
        payment: baseRequest.payment,
      }),
    );
    expect(mockCreatePurchase).toHaveBeenCalledWith(
      { currency: "USD" },
      { idempotencyKey: "idk_123" },
    );
    expect(entitlements.writeLease).toHaveBeenCalledWith("user_recipient");
    expect(checkoutResume.clearCheckoutResume).toHaveBeenCalledWith(
      "user_gifter_auth",
    );
    await vi.waitFor(() => {
      expect(email.sendGiftDeliveryEmail).toHaveBeenCalledWith({
        recipientEmail: "recipient@example.com",
        recipientClerkUserId: "user_recipient",
        welcomeUrl: "https://example.com/welcome?__clerk_ticket=ticket_123",
        message: "Enjoy NR+!",
        deliverAt: expect.any(String) as string,
        deduplicateId: "idk_123:gift_delivery",
        includesSignInLink: true,
      });
    });
  });

  it("omits the sign-in token from scheduled gift delivery emails", async () => {
    mockAuthenticatedRecipientFlow();

    const result = await purchaseGift(
      {
        ...baseRequest,
        deliverAt: "2099-01-01T12:00:00.000Z",
      },
      "user_gifter_auth",
      "session-token",
    );

    expect(result.ok).toBe(true);
    await vi.waitFor(() => {
      expect(email.sendGiftDeliveryEmail).toHaveBeenCalledWith({
        recipientEmail: "recipient@example.com",
        recipientClerkUserId: "user_recipient",
        welcomeUrl: "https://example.com/welcome",
        message: "Enjoy NR+!",
        deliverAt: "2099-01-01T12:00:00.000Z",
        deduplicateId: "idk_123:gift_delivery",
        includesSignInLink: false,
      });
    });
  });

  it("reuses an existing recipient account when the email already exists", async () => {
    const createUser = mockGuestGifterFlow({ existingRecipient: true });

    const result = await purchaseGift(baseRequest, null, "session-token");

    expect(result.ok).toBe(true);
    expect(createUser).toHaveBeenCalledTimes(1);
    expect(createUser).toHaveBeenCalledWith({
      emailAddress: ["gifter@example.com"],
      firstName: "gifter@example.com",
      lastName: "gifter@example.com",
      skipPasswordRequirement: true,
    });
  });

  it("maps Recurly payment errors", async () => {
    mockGuestGifterFlow();
    mockCreatePurchase.mockRejectedValue(new Error("declined"));
    vi.spyOn(recurlyErrors, "mapRecurlyError").mockResolvedValue({
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
      message: "Payment was declined.",
    });

    const result = await purchaseGift(baseRequest, null, "session-token");

    expect(result).toEqual({
      ok: false,
      code: "PAYMENT_DECLINED",
      message: "Payment was declined.",
      httpStatus: 402,
    });
  });
});
