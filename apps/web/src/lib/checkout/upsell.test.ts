import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  UPSELL_PLAN_CODE_FIELD,
  completeUpsellCheckout,
  createUpsellCheckoutSession,
} from "@/lib/checkout/upsell";

const mocks = vi.hoisted(() => ({
  getSubscription: vi.fn(),
  getPlan: vi.fn(),
  getAccount: vi.fn(),
  previewSubscriptionChange: vi.fn(),
  createSubscriptionChange: vi.fn(),
  getRecurlyAccountId: vi.fn(),
  getClerkUserId: vi.fn(),
  fetchRecurlyPlanPricing: vi.fn(),
  writeLease: vi.fn(),
  mapRecurlyError: vi.fn(),
  isRecurlyConfigured: vi.fn(),
}));

vi.mock("@/env", () => ({
  env: {
    APP_JWT_SECRET: "test-app-jwt-secret",
  },
}));

vi.mock("@/lib/recurly/client", () => ({
  recurlyCodeId: (code: string) => `code-${code}`,
  isRecurlyConfigured: mocks.isRecurlyConfigured,
  getRecurlyClient: () => ({
    getSubscription: mocks.getSubscription,
    getPlan: mocks.getPlan,
    getAccount: mocks.getAccount,
    previewSubscriptionChange: mocks.previewSubscriptionChange,
    createSubscriptionChange: mocks.createSubscriptionChange,
  }),
}));

vi.mock("@/lib/recurly/plans", () => ({
  fetchRecurlyPlanPricing: mocks.fetchRecurlyPlanPricing,
}));

vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mocks.getRecurlyAccountId,
  getClerkUserId: mocks.getClerkUserId,
}));

vi.mock("@/lib/entitlements", () => ({
  writeLease: mocks.writeLease,
}));

vi.mock("@/lib/recurly/errors", () => ({
  mapRecurlyError: mocks.mapRecurlyError,
}));

const subscriptionId = "sub_123";
const clerkUserId = "user_1";
const accountId = "acc_1";
const currentPlanCode = "nr-digital-monthly";
const upsellPlanCode = "nr-print-digital-annual";

const subscription = {
  plan: { code: currentPlanCode },
  account: { id: accountId },
};

const currentPlan = {
  customFields: [{ name: UPSELL_PLAN_CODE_FIELD, value: upsellPlanCode }],
};

const upsellPlan = {
  name: "Print & NRPLUS Digital",
};

const monthlyPricing = {
  unitAmount: 7.99,
  intervalUnit: "months",
  intervalLength: 1,
};

const annualPricing = {
  unitAmount: 52,
  intervalUnit: "months",
  intervalLength: 12,
};

const previewChange = {
  invoiceCollection: {
    chargeInvoice: {
      total: 26,
      subtotal: 52,
      subtotalAfterDiscount: 26,
      tax: null,
      lineItems: [{ description: "Plan change", amount: 26 }],
    },
  },
};

function mockConfiguredUpsellFlow(): void {
  mocks.isRecurlyConfigured.mockReturnValue(true);
  mocks.getSubscription.mockResolvedValue(subscription);
  mocks.getRecurlyAccountId.mockResolvedValue(accountId);
  mocks.getPlan.mockImplementation((planId: string) => {
    if (planId === `code-${currentPlanCode}`) {
      return Promise.resolve(currentPlan);
    }
    if (planId === `code-${upsellPlanCode}`) {
      return Promise.resolve(upsellPlan);
    }
    return Promise.reject(new Error(`unexpected plan ${planId}`));
  });
  mocks.fetchRecurlyPlanPricing.mockImplementation((planCode: string) => {
    if (planCode === currentPlanCode) {
      return Promise.resolve(monthlyPricing);
    }
    if (planCode === upsellPlanCode) {
      return Promise.resolve(annualPricing);
    }
    return Promise.resolve(null);
  });
  mocks.previewSubscriptionChange.mockResolvedValue(previewChange);
}

const upsellClaims = {
  kind: "upsell" as const,
  subscriptionId,
  planCode: upsellPlanCode,
  currentPlanCode,
  clerkUserId,
  sid: "sid_1",
  typ: "checkout" as const,
  currency: "USD" as const,
  totalCents: 2600,
  idk: "idk_1",
  iat: 1,
  exp: 2,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.writeLease.mockResolvedValue(undefined);
});

describe("createUpsellCheckoutSession", () => {
  it("returns NOT_CONFIGURED when Recurly is unavailable", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(false);

    const result = await createUpsellCheckoutSession(
      { subscriptionId },
      clerkUserId,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_CONFIGURED",
      httpStatus: 503,
    });
  });

  it("returns FORBIDDEN without an authenticated user", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(true);

    const result = await createUpsellCheckoutSession({ subscriptionId }, null);

    expect(result).toMatchObject({
      ok: false,
      code: "FORBIDDEN",
      httpStatus: 403,
    });
  });

  it("returns FORBIDDEN when the subscription does not belong to the user", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getSubscription.mockResolvedValue(subscription);
    mocks.getRecurlyAccountId.mockResolvedValue("acc_other");
    mocks.getAccount.mockResolvedValue({ id: accountId });
    mocks.getClerkUserId.mockReturnValue("user_other");

    const result = await createUpsellCheckoutSession(
      { subscriptionId },
      clerkUserId,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "FORBIDDEN",
      httpStatus: 403,
    });
  });

  it("returns NOT_FOUND when upsell_plan_code is not configured", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getSubscription.mockResolvedValue(subscription);
    mocks.getRecurlyAccountId.mockResolvedValue(accountId);
    mocks.getPlan.mockResolvedValue({ customFields: [] });

    const result = await createUpsellCheckoutSession(
      { subscriptionId },
      clerkUserId,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_FOUND",
      httpStatus: 404,
    });
  });

  it("returns checkout pricing and session claims for an authenticated user", async () => {
    mockConfiguredUpsellFlow();

    const result = await createUpsellCheckoutSession(
      { subscriptionId },
      clerkUserId,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.pricing).toMatchObject({
      totalCents: 2600,
      currency: "USD",
      upsell: {
        subscriptionId,
        currentPlanCode,
        upsellPlanCode,
        planName: "Print & NRPLUS Digital",
        dueToday: 2600,
        weeklyPrice: 100,
      },
    });
    expect(result.claims).toMatchObject({
      kind: "upsell",
      subscriptionId,
      planCode: upsellPlanCode,
      currentPlanCode,
      clerkUserId,
    });
    expect(mocks.previewSubscriptionChange).toHaveBeenCalledWith(
      subscriptionId,
      {
        planCode: upsellPlanCode,
        timeframe: "now",
      },
    );
  });

  it("maps Recurly errors", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getSubscription.mockRejectedValue(new Error("recurly down"));
    mocks.mapRecurlyError.mockResolvedValue({
      code: "INTERNAL",
      httpStatus: 500,
      message: "internal",
    });

    const result = await createUpsellCheckoutSession(
      { subscriptionId },
      clerkUserId,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "INTERNAL",
      httpStatus: 500,
    });
  });
});

describe("completeUpsellCheckout", () => {
  it("returns NOT_CONFIGURED when Recurly is unavailable", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(false);

    const result = await completeUpsellCheckout(upsellClaims, clerkUserId);

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_CONFIGURED",
      httpStatus: 503,
    });
  });

  it("returns FORBIDDEN when a signed-in user does not own the session", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(true);

    const result = await completeUpsellCheckout(upsellClaims, "user_other");

    expect(result).toMatchObject({
      ok: false,
      code: "FORBIDDEN",
      httpStatus: 403,
    });
  });

  it("returns VALIDATION_ERROR when planCode does not match configured upsell", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getSubscription.mockResolvedValue(subscription);
    mocks.getRecurlyAccountId.mockResolvedValue(accountId);
    mocks.getPlan.mockResolvedValue(currentPlan);

    const result = await completeUpsellCheckout(
      { ...upsellClaims, planCode: "nr-wrong-plan" },
      clerkUserId,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
      httpStatus: 400,
    });
    expect(mocks.createSubscriptionChange).not.toHaveBeenCalled();
  });

  it("changes the subscription and refreshes entitlements", async () => {
    mockConfiguredUpsellFlow();
    mocks.createSubscriptionChange.mockResolvedValue({
      id: "change_1",
      invoiceCollection: {
        chargeInvoice: { number: "1001" },
      },
    });

    const result = await completeUpsellCheckout(upsellClaims, null);

    expect(result).toEqual({
      ok: true,
      response: {
        kind: "upsell",
        subscriptionId,
        planCode: upsellPlanCode,
        invoiceNumber: "1001",
        accountCreated: false,
      },
    });
    expect(mocks.createSubscriptionChange).toHaveBeenCalledWith(
      subscriptionId,
      {
        planCode: upsellPlanCode,
        timeframe: "now",
      },
    );
    expect(mocks.writeLease).toHaveBeenCalledWith(clerkUserId);
  });

  it("maps Recurly errors on change failure", async () => {
    mockConfiguredUpsellFlow();
    mocks.createSubscriptionChange.mockRejectedValue(new Error("declined"));
    mocks.mapRecurlyError.mockResolvedValue({
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
      message: "declined",
    });

    const result = await completeUpsellCheckout(upsellClaims, clerkUserId);

    expect(result).toMatchObject({
      ok: false,
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
    });
    expect(mocks.writeLease).not.toHaveBeenCalled();
  });
});
