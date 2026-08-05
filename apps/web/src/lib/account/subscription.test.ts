import { errors as recurlyErrors } from "recurly";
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
  getSubscriptionPlanByCode: vi.fn(),
  fetchRecurlyPlanPricing: vi.fn(),
  getABillingInfo: vi.fn(),
  getBillingInfo: vi.fn(),
}));

vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mocks.getRecurlyAccountId,
}));

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mocks.isRecurlyConfigured,
  getRecurlyClient: () => ({
    listAccountSubscriptions: () => ({
      each: mocks.listEach,
    }),
    getABillingInfo: mocks.getABillingInfo,
    getBillingInfo: mocks.getBillingInfo,
  }),
}));

vi.mock("@/lib/recurly/plans", () => ({
  fetchRecurlyPlanPricing: mocks.fetchRecurlyPlanPricing,
}));

vi.mock("@/sanity/get-subscription-plan-by-code", () => ({
  getSubscriptionPlanByCode: mocks.getSubscriptionPlanByCode,
}));

vi.mock("@/lib/currency", () => ({
  formatCents: (cents: number) => `$${(cents / 100).toFixed(0)}`,
}));

vi.mock("next-i18next/server", () => ({
  getT: vi.fn(() => ({
    t: (key: string, options?: { price?: string }) => {
      if (key === "status.active") {
        return "Active";
      }
      if (key === "status.canceled") {
        return "Canceled";
      }
      if (key === "status.expired") {
        return "Expired";
      }
      if (key === "planCard.pricePerMonth") {
        return `${options?.price}/month`;
      }
      if (key === "planCard.pricePerYear") {
        return `${options?.price}/year`;
      }
      return key;
    },
  })),
  initServerI18next: vi.fn(),
}));

import { getCurrentUserSubscription } from "@/lib/account/subscription";

const activeAnnualSubscription = {
  id: "sub_1",
  state: "active",
  plan: { code: "nr-print-annual" },
  billingInfoId: "bi_subscription",
  currentPeriodEndsAt: new Date("2026-03-14T00:00:00.000Z"),
  activatedAt: new Date("2021-03-01T00:00:00.000Z"),
  unitAmount: 199,
};

const subscriptionBillingInfo = {
  id: "bi_subscription",
  primaryPaymentMethod: false,
  paymentMethod: {
    cardType: "Visa",
    lastFour: "9999",
  },
  address: {
    street1: "69th Flr",
    street2: "One World Trade Center",
    city: "New York",
    region: "NY",
    postalCode: "10007",
    country: "US",
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
  mocks.isRecurlyConfigured.mockReturnValue(true);
  mocks.getRecurlyAccountId.mockResolvedValue("acc_1");
  mocks.listEach.mockImplementation(() =>
    asyncIterableOf([activeAnnualSubscription]),
  );
  mocks.getSubscriptionPlanByCode.mockResolvedValue({
    displayName: "Annual Digital + Print Edition",
    benefits: ["Unlimited access to all articles"],
    couponCode: null,
  });
  mocks.fetchRecurlyPlanPricing.mockResolvedValue({
    unitAmount: 199,
    intervalUnit: "months",
    intervalLength: 12,
  });
  mocks.getABillingInfo.mockResolvedValue(subscriptionBillingInfo);
  mocks.getBillingInfo.mockResolvedValue(subscriptionBillingInfo);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("getCurrentUserSubscription", () => {
  it("returns null subscription when Recurly is not configured", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(false);

    await expect(getCurrentUserSubscription("user_1")).resolves.toEqual({
      subscription: null,
    });
    expect(mocks.getABillingInfo).not.toHaveBeenCalled();
  });

  it("returns null subscription when the user has no Recurly account", async () => {
    mocks.getRecurlyAccountId.mockResolvedValue(null);

    await expect(getCurrentUserSubscription("user_1")).resolves.toEqual({
      subscription: null,
    });
    expect(mocks.getABillingInfo).not.toHaveBeenCalled();
  });

  it("returns null subscription when there is no primary subscription", async () => {
    mocks.listEach.mockImplementation(() => asyncIterableOf([]));

    await expect(getCurrentUserSubscription("user_1")).resolves.toEqual({
      subscription: null,
    });
    expect(mocks.getABillingInfo).not.toHaveBeenCalled();
  });

  it("returns merged subscription metadata, billing address, and payment method for a live plan", async () => {
    const result = await getCurrentUserSubscription("user_1");

    expect(mocks.getABillingInfo).toHaveBeenCalledWith(
      "acc_1",
      "bi_subscription",
    );
    expect(result.subscription).toMatchObject({
      planName: "Annual Digital + Print Edition",
      status: "active",
      statusLabel: "Active",
      renewalDate: "March 14, 2026",
      startDate: new Date("2021-03-01T00:00:00.000Z"),
      priceLabel: "$199/year",
      benefits: ["Unlimited access to all articles"],
      planCode: "nr-print-annual",
    });
    expect(result.subscription?.paymentMethod).toEqual({
      billingInfoId: "bi_subscription",
      type: "card",
      brand: "visa",
      last4: "9999",
      isDefault: false,
    });
    expect(result.subscription?.billingAddress?.lines).toEqual([
      "69th Flr",
      "One World Trade Center",
      "New York, NY, 10007",
      "United States",
    ]);
    expect(mocks.getSubscriptionPlanByCode).toHaveBeenCalledWith(
      "nr-print-annual",
    );
  });

  it("throws MissingBillingInfoError when the subscription has no billing info", async () => {
    mocks.getABillingInfo.mockRejectedValue(
      new recurlyErrors.NotFoundError("Not found", "not_found", {}),
    );

    await expect(getCurrentUserSubscription("user_1")).rejects.toThrow(
      "No billing info found for subscription sub_1",
    );
  });

  it("prefers the subscription's own unitAmount over the plan's current list price", async () => {
    mocks.fetchRecurlyPlanPricing.mockResolvedValue({
      unitAmount: 249,
      intervalUnit: "months",
      intervalLength: 12,
    });

    const result = await getCurrentUserSubscription("user_1");

    expect(result.subscription?.priceLabel).toBe("$199/year");
  });

  it("returns an empty priceLabel when Recurly plan pricing is unavailable", async () => {
    mocks.fetchRecurlyPlanPricing.mockResolvedValue(null);

    const result = await getCurrentUserSubscription("user_1");

    expect(result.subscription?.priceLabel).toBe("");
  });

  it("falls back to currentTermStartedAt when activatedAt is unset", async () => {
    mocks.listEach.mockImplementation(() =>
      asyncIterableOf([
        {
          state: "active",
          plan: { code: "nr-print-annual" },
          currentPeriodEndsAt: new Date("2026-03-14T00:00:00.000Z"),
          activatedAt: null,
          currentTermStartedAt: new Date("2022-06-15T00:00:00.000Z"),
        },
      ]),
    );

    const result = await getCurrentUserSubscription("user_1");

    expect(result.subscription?.startDate).toEqual(
      new Date("2022-06-15T00:00:00.000Z"),
    );
  });

  it("prefers a non-gift subscription over an active gift subscription", async () => {
    mocks.listEach.mockImplementation(() =>
      asyncIterableOf([
        {
          state: "active",
          plan: { code: "nr-gift-monthly" },
          currentPeriodEndsAt: new Date("2027-01-01T00:00:00.000Z"),
        },
        activeAnnualSubscription,
      ]),
    );

    const result = await getCurrentUserSubscription("user_1");

    expect(result.subscription?.planCode).toBe("nr-print-annual");
  });

  it("returns null subscription when the primary subscription is expired", async () => {
    mocks.listEach.mockImplementation(() =>
      asyncIterableOf([
        {
          id: "sub_expired",
          state: "expired",
          plan: { code: "nr-print-annual" },
          currentPeriodEndsAt: new Date("2025-01-01T00:00:00.000Z"),
        },
      ]),
    );

    await expect(getCurrentUserSubscription("user_1")).resolves.toEqual({
      subscription: null,
    });
    expect(mocks.getABillingInfo).not.toHaveBeenCalled();
    expect(mocks.getBillingInfo).not.toHaveBeenCalled();
  });
});
