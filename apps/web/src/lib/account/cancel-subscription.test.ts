import { beforeEach, describe, expect, it, vi } from "vitest";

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
  listSubscriptionsEach: vi.fn(),
  getPlan: vi.fn(),
  cancelSubscription: vi.fn(),
  fetchRecurlyPlanPricing: vi.fn(),
  writeLease: vi.fn(),
}));

vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mocks.getRecurlyAccountId,
}));

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mocks.isRecurlyConfigured,
  recurlyCodeId: (code: string) => `code-${code}`,
  getRecurlyClient: () => ({
    listAccountSubscriptions: () => ({
      each: mocks.listSubscriptionsEach,
    }),
    getPlan: mocks.getPlan,
    cancelSubscription: mocks.cancelSubscription,
  }),
}));

vi.mock("@/lib/recurly/plans", () => ({
  fetchRecurlyPlanPricing: mocks.fetchRecurlyPlanPricing,
}));

vi.mock("@/lib/entitlements", () => ({
  writeLease: mocks.writeLease,
}));

vi.mock("next-i18next/server", () => ({
  getT: vi.fn(() => ({
    t: (key: string, options?: { price?: string }) => {
      if (key === "pricePerMonth") {
        return `${options?.price ?? ""}/mo`;
      }
      if (key === "pricePerYear") {
        return `${options?.price ?? ""}/year`;
      }
      if (key === "errors.noSubscription") {
        return "No active subscription was found.";
      }
      return key;
    },
  })),
  initServerI18next: vi.fn(),
}));

import {
  cancelSubscription,
  getCancelSubscriptionRetentionOffers,
} from "@/lib/account/cancel-subscription";

const activeAnnualSubscription = {
  id: "sub_annual",
  state: "active",
  plan: { code: "nr-print-digital-annual" },
  currentPeriodEndsAt: new Date("2099-08-01T12:00:00.000Z"),
};

const annualPricing = {
  unitAmount: 199,
  intervalUnit: "months",
  intervalLength: 12,
};

const discountedAnnualPricing = {
  unitAmount: 199,
  intervalUnit: "months",
  intervalLength: 12,
  couponDiscountedAmount: 99,
};

const monthlyPricing = {
  unitAmount: 14,
  intervalUnit: "months",
  intervalLength: 1,
};

describe("getCancelSubscriptionRetentionOffers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getRecurlyAccountId.mockResolvedValue("acct_1");
    mocks.listSubscriptionsEach.mockReturnValue(
      asyncIterableOf([activeAnnualSubscription]),
    );
    mocks.getPlan.mockResolvedValue({
      customFields: [
        { name: "retention_coupon_code", value: "retention-half" },
        {
          name: "retention_monthly_plan_code",
          value: "nr-digital-monthly",
        },
      ],
    });
    mocks.fetchRecurlyPlanPricing.mockImplementation(
      (_planCode: string, couponCode?: string | null) => {
        if (couponCode === "retention-half") {
          return Promise.resolve(discountedAnnualPricing);
        }
        if (_planCode === "nr-digital-monthly") {
          return Promise.resolve(monthlyPricing);
        }
        return Promise.resolve(annualPricing);
      },
    );
  });

  it("returns null when Recurly is not configured", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(false);

    await expect(
      getCancelSubscriptionRetentionOffers("user_1"),
    ).resolves.toBeNull();
  });

  it("returns retention offers for the cancel flow", async () => {
    const result = await getCancelSubscriptionRetentionOffers("user_1");

    expect(result).toEqual([
      {
        id: "half-price",
        priceLabel: "$99/year",
        originalPriceLabel: "$199/year",
        available: true,
      },
      {
        id: "pause",
        priceLabel: null,
        originalPriceLabel: null,
        available: true,
      },
      {
        id: "switch-monthly",
        priceLabel: "$14/mo",
        originalPriceLabel: null,
        available: true,
      },
    ]);
  });
});

describe("cancelSubscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getRecurlyAccountId.mockResolvedValue("acct_1");
    mocks.listSubscriptionsEach.mockReturnValue(
      asyncIterableOf([activeAnnualSubscription]),
    );
    mocks.cancelSubscription.mockResolvedValue(activeAnnualSubscription);
    mocks.writeLease.mockResolvedValue(undefined);
  });

  it("cancels the subscription at term end and returns the summary", async () => {
    const result = await cancelSubscription("user_1", "sub_annual");

    expect(result).toEqual({
      ok: true,
      summary: {
        subscriptionId: "sub_annual",
        planCode: "nr-print-digital-annual",
        planName: "nr-print-digital-annual",
        accessUntil: "August 1, 2099",
        lossOfAccessItems: [],
      },
    });
    expect(mocks.cancelSubscription).toHaveBeenCalledWith("sub_annual", {
      body: { timeframe: "term_end" },
    });
    expect(mocks.writeLease).toHaveBeenCalledWith("user_1");
  });

  it("rejects when the subscription is already canceled", async () => {
    mocks.listSubscriptionsEach.mockReturnValue(
      asyncIterableOf([
        {
          ...activeAnnualSubscription,
          state: "canceled",
        },
      ]),
    );

    const result = await cancelSubscription("user_1", "sub_annual");

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "No active subscription was found.",
      httpStatus: 404,
    });
    expect(mocks.cancelSubscription).not.toHaveBeenCalled();
  });

  it("rejects a subscription id that does not belong to the account", async () => {
    const result = await cancelSubscription("user_1", "sub_foreign");

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "No active subscription was found.",
      httpStatus: 404,
    });
    expect(mocks.cancelSubscription).not.toHaveBeenCalled();
  });
});
