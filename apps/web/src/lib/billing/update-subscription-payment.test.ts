import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function asyncIterableOf<T>(items: readonly T[]): AsyncIterable<T> {
  return {
    [Symbol.asyncIterator]() {
      let index = 0;
      return {
        async next() {
          await Promise.resolve();
          if (index >= items.length) {
            return { done: true as const, value: undefined };
          }
          const value = items.at(index);
          index += 1;
          if (value == null) {
            return { done: true as const, value: undefined };
          }
          return { done: false as const, value };
        },
      };
    },
  };
}

const mocks = vi.hoisted(() => ({
  getRecurlyAccountId: vi.fn(),
  isRecurlyConfigured: vi.fn(),
  listEach: vi.fn(),
  createBillingInfo: vi.fn(),
  updateSubscription: vi.fn(),
  getABillingInfo: vi.fn(),
  getBillingInfo: vi.fn(),
  verifyStoredPaymentMethod: vi.fn(),
  mapRecurlyError: vi.fn(),
}));

vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mocks.getRecurlyAccountId,
}));

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mocks.isRecurlyConfigured,
  getIdempotencyKeyHeaders: ({
    idempotencyKey,
  }: {
    idempotencyKey: string;
  }) => ({
    headers: { "Idempotency-Key": idempotencyKey },
  }),
  getRecurlyClient: () => ({
    listAccountSubscriptions: () => ({
      each: mocks.listEach,
    }),
    createBillingInfo: mocks.createBillingInfo,
    updateSubscription: mocks.updateSubscription,
    getABillingInfo: mocks.getABillingInfo,
    getBillingInfo: mocks.getBillingInfo,
  }),
}));

vi.mock("@/lib/billing/verify-stored-payment", () => ({
  verifyStoredPaymentMethod: mocks.verifyStoredPaymentMethod,
}));

vi.mock("@/lib/recurly/errors", () => ({
  mapRecurlyError: mocks.mapRecurlyError,
}));

vi.mock("next-i18next/server", () => ({
  getT: vi.fn(() => ({
    t: (key: string) => key,
  })),
  initServerI18next: vi.fn(),
}));

import { updateSubscriptionPayment } from "@/lib/billing/update-subscription-payment";

const subscription = {
  id: "sub_1",
  state: "active",
  plan: { code: "nr-print-annual" },
  billingInfoId: "bi_old",
  currentPeriodEndsAt: new Date("2026-03-14T00:00:00.000Z"),
};

const billingInfo = {
  id: "bi_new",
  primaryPaymentMethod: true,
  paymentMethod: {
    cardType: "Visa",
    lastFour: "4242",
    expMonth: 12,
    expYear: 2030,
  },
};

describe("updateSubscriptionPayment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getRecurlyAccountId.mockResolvedValue("acc_1");
    mocks.listEach.mockImplementation(() => asyncIterableOf([subscription]));
    mocks.updateSubscription.mockResolvedValue({
      ...subscription,
      billingInfoId: "bi_new",
    });
    mocks.getABillingInfo.mockResolvedValue(billingInfo);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns NOT_CONFIGURED when Recurly is missing", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(false);

    const result = await updateSubscriptionPayment("user_1", "sub_1", {
      payment: { type: "stored", billingInfoId: "bi_new" },
      idempotencyKey: "idk_1",
    });

    expect(result).toEqual({
      ok: false,
      code: "NOT_CONFIGURED",
      message: "errors.notConfigured",
      httpStatus: 503,
    });
  });

  it("pins an owned stored billingInfoId onto the subscription", async () => {
    mocks.verifyStoredPaymentMethod.mockResolvedValue(true);

    const result = await updateSubscriptionPayment("user_1", "sub_1", {
      payment: { type: "stored", billingInfoId: "bi_new" },
      idempotencyKey: "idk_1",
    });

    expect(mocks.verifyStoredPaymentMethod).toHaveBeenCalledWith(
      "user_1",
      "bi_new",
    );
    expect(mocks.updateSubscription).toHaveBeenCalledWith(
      "sub_1",
      { billingInfoId: "bi_new" },
      { headers: { "Idempotency-Key": "idk_1" } },
    );
    expect(result).toEqual({
      ok: true,
      response: {
        paymentMethod: {
          billingInfoId: "bi_new",
          type: "card",
          brand: "visa",
          last4: "4242",
          expMonth: 12,
          expYear: 2030,
          isDefault: true,
        },
      },
    });
  });

  it("rejects a foreign stored billingInfoId", async () => {
    mocks.verifyStoredPaymentMethod.mockResolvedValue(false);

    const result = await updateSubscriptionPayment("user_1", "sub_1", {
      payment: { type: "stored", billingInfoId: "bi_foreign" },
      idempotencyKey: "idk_1",
    });

    expect(result).toEqual({
      ok: false,
      code: "FORBIDDEN",
      message: "errors.foreignBillingInfo",
      httpStatus: 403,
    });
    expect(mocks.updateSubscription).not.toHaveBeenCalled();
  });

  it("creates billing info from a Recurly.js token then pins it", async () => {
    mocks.createBillingInfo.mockResolvedValue({ id: "bi_token" });
    mocks.updateSubscription.mockResolvedValue({
      ...subscription,
      billingInfoId: "bi_token",
    });
    mocks.getABillingInfo.mockResolvedValue({
      ...billingInfo,
      id: "bi_token",
    });

    const result = await updateSubscriptionPayment("user_1", "sub_1", {
      payment: { type: "token", tokenId: "tok_1" },
      threeDSecureActionResultTokenId: "3ds_1",
      idempotencyKey: "idk_1",
    });

    expect(mocks.createBillingInfo).toHaveBeenCalledWith(
      "acc_1",
      {
        tokenId: "tok_1",
        threeDSecureActionResultTokenId: "3ds_1",
      },
      { headers: { "Idempotency-Key": "idk_1" } },
    );
    expect(mocks.updateSubscription).toHaveBeenCalledWith(
      "sub_1",
      { billingInfoId: "bi_token" },
      { headers: { "Idempotency-Key": "idk_1" } },
    );
    expect(result).toEqual({
      ok: true,
      response: {
        paymentMethod: {
          billingInfoId: "bi_token",
          type: "card",
          brand: "visa",
          last4: "4242",
          expMonth: 12,
          expYear: 2030,
          isDefault: true,
        },
      },
    });
  });

  it("maps Recurly failures", async () => {
    mocks.verifyStoredPaymentMethod.mockResolvedValue(true);
    mocks.updateSubscription.mockRejectedValue(new Error("boom"));
    mocks.mapRecurlyError.mockResolvedValue({
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
      message: "declined",
    });

    const result = await updateSubscriptionPayment("user_1", "sub_1", {
      payment: { type: "stored", billingInfoId: "bi_new" },
      idempotencyKey: "idk_1",
    });

    expect(result).toEqual({
      ok: false,
      code: "PAYMENT_DECLINED",
      message: "declined",
      httpStatus: 402,
      details: undefined,
    });
  });

  it("returns NOT_FOUND when the requested subscription is not owned", async () => {
    const result = await updateSubscriptionPayment("user_1", "sub_foreign", {
      payment: { type: "stored", billingInfoId: "bi_new" },
      idempotencyKey: "idk_1",
    });

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "errors.subscriptionNotFound",
      httpStatus: 404,
    });
    expect(mocks.verifyStoredPaymentMethod).not.toHaveBeenCalled();
    expect(mocks.updateSubscription).not.toHaveBeenCalled();
  });
});
