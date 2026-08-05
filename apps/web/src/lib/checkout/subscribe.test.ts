import { beforeEach, describe, expect, it, vi } from "vitest";

import { subscribeCheckout } from "@/lib/checkout/subscribe";

const mocks = vi.hoisted(() => {
  const liveSubscriptions: { plan?: { code?: string } }[] = [];

  return {
    verifyCheckoutSession: vi.fn(),
    createPurchase: vi.fn(),
    completeUpsellCheckout: vi.fn(),
    mapRecurlyError: vi.fn(),
    getRecurlyAccountId: vi.fn(),
    deleteUser: vi.fn(),
    createUser: vi.fn(),
    updateUserMetadata: vi.fn(),
    getUser: vi.fn(),
    getUserList: vi.fn(),
    createSignInToken: vi.fn(),
    writeLease: vi.fn(),
    clearCheckoutResume: vi.fn(),
    getSubscription: vi.fn(),
    ensureIntroConversionScheduled: vi.fn(),
    liveSubscriptions,
    eachLiveSubscriptions(): AsyncIterable<{ plan?: { code?: string } }> {
      return {
        [Symbol.asyncIterator]() {
          let index = 0;
          return {
            async next() {
              await Promise.resolve();
              if (index >= liveSubscriptions.length) {
                return { done: true as const, value: undefined };
              }
              const value = liveSubscriptions.at(index);
              index += 1;
              if (value == null) {
                return { done: true as const, value: undefined };
              }
              return { done: false as const, value };
            },
          };
        },
      };
    },
  };
});

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: () => true,
  getRecurlyClient: () => ({
    getSubscription: mocks.getSubscription,
    listAccountSubscriptions: () => ({
      each: () => mocks.eachLiveSubscriptions(),
    }),
  }),
}));

vi.mock("@/lib/recurly/intro-conversion", () => ({
  ensureIntroConversionScheduled: mocks.ensureIntroConversionScheduled,
}));

vi.mock("@/lib/checkout-session", () => ({
  verifyCheckoutSession: mocks.verifyCheckoutSession,
  isPurchasableCheckoutKind: (kind: string) =>
    kind === "plan" || kind === "credits" || kind === "pdf",
  isSubscribeCheckoutKind: (kind: string) =>
    kind === "plan" ||
    kind === "credits" ||
    kind === "pdf" ||
    kind === "upsell",
}));

vi.mock("@/lib/recurly/purchase", async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    buildPurchaseBody: vi.fn().mockReturnValue({}),
    createPurchase: mocks.createPurchase,
  };
});

vi.mock("@/lib/recurly/errors", () => ({
  mapRecurlyError: mocks.mapRecurlyError,
}));

vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mocks.getRecurlyAccountId,
  resolvePurchaseAccountRef: vi.fn().mockResolvedValue({
    type: "clerk_user",
    clerkUserId: "user_guest",
    email: "guest@example.com",
  }),
}));

vi.mock("@/lib/checkout/resume", () => ({
  clearCheckoutResume: mocks.clearCheckoutResume,
}));

vi.mock("@/lib/billing/verify-stored-payment", () => ({
  verifyStoredPaymentMethod: vi.fn().mockResolvedValue(true),
}));

vi.mock("@/lib/entitlements", () => ({ writeLease: mocks.writeLease }));

vi.mock("@/lib/meter-store", () => ({
  getMeterStore: () => ({ grantCredits: vi.fn().mockResolvedValue(true) }),
}));

vi.mock("@/lib/plans", () => ({
  packSize: () => 10,
}));

vi.mock("@/lib/email", () => ({
  sendCheckoutPasswordSetupEmail: vi.fn().mockResolvedValue(undefined),
  sendPurchaseConfirmationEmail: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/welcome/sign-in-token", () => ({
  createWelcomeSignInUrl: vi
    .fn()
    .mockResolvedValue("https://example.com/welcome?__clerk_ticket=abc"),
}));

vi.mock("@/lib/checkout/upsell", () => ({
  completeUpsellCheckout: mocks.completeUpsellCheckout,
}));

vi.mock("@/lib/app-url", () => ({ getAppUrl: () => "https://example.com" }));

vi.mock("@clerk/nextjs/errors", () => ({
  isClerkAPIResponseError: () => false,
}));

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: vi.fn().mockResolvedValue({
    users: {
      getUser: mocks.getUser,
      getUserList: mocks.getUserList,
      createUser: mocks.createUser,
      deleteUser: mocks.deleteUser,
      updateUserMetadata: mocks.updateUserMetadata,
    },
    signInTokens: {
      createSignInToken: mocks.createSignInToken,
    },
  }),
}));

const planClaims = {
  sid: "sid-1",
  typ: "checkout" as const,
  kind: "plan" as const,
  planCode: "nr-monthly",
  currency: "USD" as const,
  totalCents: 1000,
  idk: "idk-123",
  iat: 0,
  exp: 0,
};

const successfulPurchase = {
  chargeInvoice: { number: "1001", id: "inv_1", subscriptionIds: ["sub_1"] },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.liveSubscriptions.length = 0;
  mocks.verifyCheckoutSession.mockReturnValue(planClaims);
  mocks.getRecurlyAccountId.mockResolvedValue(null);
  mocks.getUserList.mockResolvedValue({ data: [] });
  mocks.writeLease.mockResolvedValue(undefined);
  mocks.getSubscription.mockResolvedValue({ id: "sub_1", state: "active" });
  mocks.ensureIntroConversionScheduled.mockResolvedValue("skipped");
  mocks.getUser.mockResolvedValue({
    primaryEmailAddress: { emailAddress: "user@example.com" },
  });
  mocks.createSignInToken.mockResolvedValue({ token: "stok_test" });
});

describe("subscribeCheckout — already subscribed", () => {
  it("returns ALREADY_SUBSCRIBED for an exact matching live plan code", async () => {
    mocks.getRecurlyAccountId.mockResolvedValue("acc_1");
    mocks.liveSubscriptions.push({ plan: { code: "nr-monthly" } });

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result).toMatchObject({
      ok: false,
      code: "ALREADY_SUBSCRIBED",
      httpStatus: 409,
    });
    expect(mocks.createPurchase).not.toHaveBeenCalled();
  });

  it("does not conflict with a different plan in the same exclusivity group", async () => {
    mocks.getRecurlyAccountId.mockResolvedValue("acc_1");
    mocks.liveSubscriptions.push({ plan: { code: "nr-annual" } });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result).toMatchObject({ ok: true });
    expect(mocks.createPurchase).toHaveBeenCalled();
  });
});

describe("subscribeCheckout — 3DS idempotency key", () => {
  it("uses the session idempotency key for the initial charge", async () => {
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(mocks.createPurchase).toHaveBeenCalledWith(expect.anything(), {
      idempotencyKey: "idk-123",
    });
  });

  it("derives a distinct key from the 3DS result token on retry", async () => {
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        threeDSecureActionResultTokenId: "3ds_result_1",
      },
      "user_1",
      "session-token",
    );

    expect(mocks.createPurchase).toHaveBeenCalledWith(expect.anything(), {
      idempotencyKey: "idk-123-3ds-6239efce032db920",
    });
  });

  it("derives a different key for a second 3DS result token", async () => {
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        threeDSecureActionResultTokenId: "3ds_result_2",
      },
      "user_1",
      "session-token",
    );

    expect(mocks.createPurchase).toHaveBeenCalledWith(expect.anything(), {
      idempotencyKey: "idk-123-3ds-3ad975d9768da586",
    });
  });
});

describe("subscribeCheckout — guest rollback", () => {
  it("deletes the created guest user when the charge fails", async () => {
    mocks.createUser.mockResolvedValue({ id: "user_guest" });
    mocks.createPurchase.mockRejectedValue(new Error("card declined"));
    mocks.mapRecurlyError.mockResolvedValue({
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
      message: "declined",
    });

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result.ok).toBe(false);
    expect(mocks.deleteUser).toHaveBeenCalledWith("user_guest");
  });

  it("does not delete the account for an authenticated failure", async () => {
    mocks.createPurchase.mockRejectedValue(new Error("card declined"));
    mocks.mapRecurlyError.mockResolvedValue({
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
      message: "declined",
    });

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result.ok).toBe(false);
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("keeps the guest user when the charge requires 3DS", async () => {
    mocks.createUser.mockResolvedValue({ id: "user_guest" });
    mocks.createPurchase.mockRejectedValue(new Error("3ds required"));
    mocks.mapRecurlyError.mockResolvedValue({
      code: "THREE_D_SECURE_REQUIRED",
      httpStatus: 422,
      message: "3ds required",
      details: { actionTokenId: "act_1" },
    });

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result.ok).toBe(false);
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("keeps the guest user when finalization fails after a successful charge", async () => {
    mocks.createUser.mockResolvedValue({ id: "user_guest" });
    mocks.createPurchase.mockResolvedValue({ chargeInvoice: { number: null } });
    mocks.mapRecurlyError.mockResolvedValue({
      code: "INTERNAL",
      httpStatus: 500,
      message: "internal",
    });

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result.ok).toBe(false);
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });
});

describe("subscribeCheckout — guest user reuse on 3DS retry", () => {
  it("reuses the guest user created by the same checkout session", async () => {
    mocks.getUserList.mockResolvedValue({
      data: [{ id: "user_guest", privateMetadata: { checkoutSid: "sid-1" } }],
    });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        threeDSecureActionResultTokenId: "3ds_result_1",
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result.ok).toBe(true);
    expect(mocks.createUser).not.toHaveBeenCalled();
    expect(mocks.createPurchase).toHaveBeenCalledWith(expect.anything(), {
      idempotencyKey: "idk-123-3ds-6239efce032db920",
    });
  });

  it("returns EMAIL_EXISTS when the email belongs to a real account", async () => {
    mocks.getUserList.mockResolvedValue({
      data: [{ id: "user_other", privateMetadata: {} }],
    });

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result).toMatchObject({ ok: false, code: "EMAIL_EXISTS" });
    expect(mocks.createUser).not.toHaveBeenCalled();
    expect(mocks.createPurchase).not.toHaveBeenCalled();
  });

  it("stamps new guest users with the checkout session id", async () => {
    mocks.createUser.mockResolvedValue({ id: "user_guest" });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(mocks.createUser).toHaveBeenCalledWith({
      emailAddress: ["guest@example.com"],
      firstName: "guest@example.com",
      lastName: "guest@example.com",
      skipPasswordRequirement: true,
      privateMetadata: { checkoutSid: "sid-1" },
    });
  });

  it("reclaims a guest user orphaned by a different checkout session", async () => {
    mocks.getUserList.mockResolvedValue({
      data: [
        { id: "user_orphan", privateMetadata: { checkoutSid: "sid-old" } },
      ],
    });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result.ok).toBe(true);
    expect(mocks.createUser).not.toHaveBeenCalled();
    expect(mocks.updateUserMetadata).toHaveBeenCalledWith("user_orphan", {
      privateMetadata: { checkoutSid: "sid-1" },
    });
  });

  it("clears the checkout stamp after a successful guest purchase", async () => {
    mocks.createUser.mockResolvedValue({ id: "user_guest" });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result.ok).toBe(true);
    expect(mocks.updateUserMetadata).toHaveBeenCalledWith("user_guest", {
      privateMetadata: { checkoutSid: null },
    });
  });

  it("does not fail the purchase when clearing the stamp fails", async () => {
    mocks.createUser.mockResolvedValue({ id: "user_guest" });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);
    mocks.updateUserMetadata.mockRejectedValue(new Error("clerk down"));

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result.ok).toBe(true);
  });
});

describe("subscribeCheckout — guest auto sign-in token", () => {
  it("mints a sign-in token for a guest purchase that creates an account", async () => {
    mocks.createUser.mockResolvedValue({ id: "user_guest" });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      {
        payment: { type: "token", tokenId: "tok_1" },
        email: "guest@example.com",
      },
      null,
      "session-token",
    );

    expect(result).toMatchObject({
      ok: true,
      response: { accountCreated: true, signInToken: "stok_test" },
    });
    expect(mocks.createSignInToken).toHaveBeenCalledWith({
      userId: "user_guest",
      expiresInSeconds: 60,
    });
  });

  it("omits the sign-in token for an authenticated purchase", async () => {
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.response).not.toHaveProperty("signInToken");
    expect(mocks.createSignInToken).not.toHaveBeenCalled();
  });
});

describe("subscribeCheckout — plan response fields", () => {
  it("returns subscriptionId for plan purchases", async () => {
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result).toMatchObject({
      ok: true,
      response: {
        kind: "plan",
        subscriptionId: "sub_1",
      },
    });
  });

  it("returns daisyChainId and planCode when a daisy chain is attached", async () => {
    mocks.verifyCheckoutSession.mockReturnValue({
      ...planClaims,
      daisyChainId: "daisy-chain-1",
    });
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result).toMatchObject({
      ok: true,
      response: {
        kind: "plan",
        planCode: planClaims.planCode,
        daisyChainId: "daisy-chain-1",
      },
    });
  });

  it("does not return subscriptionId for credit purchases", async () => {
    mocks.verifyCheckoutSession.mockReturnValue({
      ...planClaims,
      kind: "credits",
      creditItemCode: "credits-10",
    });
    mocks.createPurchase.mockResolvedValue({
      chargeInvoice: { number: "1002", id: "inv_2" },
    });

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.response.kind).toBe("credits");
    expect(result.response).not.toHaveProperty("subscriptionId");
  });
});

describe("subscribeCheckout — intro conversion scheduling", () => {
  it("schedules the intro conversion after a successful plan purchase", async () => {
    mocks.createPurchase.mockResolvedValue(successfulPurchase);

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result.ok).toBe(true);
    expect(mocks.getSubscription).toHaveBeenCalledWith("sub_1");
    expect(mocks.ensureIntroConversionScheduled).toHaveBeenCalledWith({
      id: "sub_1",
      state: "active",
    });
  });

  it("does not fail the checkout when conversion scheduling throws", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mocks.createPurchase.mockResolvedValue(successfulPurchase);
    mocks.ensureIntroConversionScheduled.mockRejectedValue(
      new Error("recurly down"),
    );

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result).toMatchObject({
      ok: true,
      response: { kind: "plan", subscriptionId: "sub_1" },
    });
    consoleErrorSpy.mockRestore();
  });

  it("does not schedule a conversion for credit purchases", async () => {
    mocks.verifyCheckoutSession.mockReturnValue({
      ...planClaims,
      kind: "credits",
      creditItemCode: "credits-10",
    });
    mocks.createPurchase.mockResolvedValue({
      chargeInvoice: { number: "1002", id: "inv_2" },
    });

    const result = await subscribeCheckout(
      { payment: { type: "token", tokenId: "tok_1" } },
      "user_1",
      "session-token",
    );

    expect(result.ok).toBe(true);
    expect(mocks.ensureIntroConversionScheduled).not.toHaveBeenCalled();
  });
});

describe("subscribeCheckout — upsell session", () => {
  const upsellClaims = {
    kind: "upsell" as const,
    subscriptionId: "sub_123",
    planCode: "nr-print-digital-annual",
    currentPlanCode: "nr-digital-monthly",
    clerkUserId: "user_1",
    sid: "sid_upsell",
    typ: "checkout" as const,
    currency: "USD" as const,
    totalCents: 2600,
    idk: "idk_upsell",
    iat: 1,
    exp: 2,
  };

  it("completes an upsell without payment details", async () => {
    mocks.verifyCheckoutSession.mockReturnValue(upsellClaims);
    mocks.completeUpsellCheckout.mockResolvedValue({
      ok: true,
      response: {
        kind: "upsell",
        subscriptionId: "sub_123",
        planCode: "nr-print-digital-annual",
        invoiceNumber: "1001",
        accountCreated: false,
      },
    });

    const result = await subscribeCheckout({}, "user_1", "session-token");

    expect(result).toEqual({
      ok: true,
      response: {
        kind: "upsell",
        subscriptionId: "sub_123",
        planCode: "nr-print-digital-annual",
        invoiceNumber: "1001",
        accountCreated: false,
      },
    });
    expect(mocks.completeUpsellCheckout).toHaveBeenCalledWith(
      upsellClaims,
      "user_1",
    );
    expect(mocks.createPurchase).not.toHaveBeenCalled();
  });
});
