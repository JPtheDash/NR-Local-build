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
  listEach: vi.fn(),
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
  }),
}));

import {
  getExactLiveSubscriptionMap,
  getLivePlanCodes,
  hasExactLiveSubscription,
} from "@/lib/checkout/plan-eligibility";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.isRecurlyConfigured.mockReturnValue(true);
  mocks.getRecurlyAccountId.mockResolvedValue("acc_1");
  mocks.listEach.mockImplementation(() =>
    asyncIterableOf([
      { plan: { code: "nr-monthly" } },
      { plan: { code: "nr-print-annual" } },
    ]),
  );
});

describe("getLivePlanCodes", () => {
  it("returns an empty set when Recurly is not configured", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(false);

    await expect(getLivePlanCodes("user_1")).resolves.toEqual(new Set());
    expect(mocks.getRecurlyAccountId).not.toHaveBeenCalled();
  });

  it("returns an empty set when the user has no Recurly account", async () => {
    mocks.getRecurlyAccountId.mockResolvedValue(null);

    await expect(getLivePlanCodes("user_1")).resolves.toEqual(new Set());
  });

  it("returns exact live plan codes", async () => {
    await expect(getLivePlanCodes("user_1")).resolves.toEqual(
      new Set(["nr-monthly", "nr-print-annual"]),
    );
  });
});

describe("hasExactLiveSubscription", () => {
  it("returns true only for an exact matching plan code", async () => {
    await expect(
      hasExactLiveSubscription("user_1", "nr-monthly"),
    ).resolves.toBe(true);
    await expect(hasExactLiveSubscription("user_1", "nr-annual")).resolves.toBe(
      false,
    );
  });

  it("returns false when Recurly is not configured", async () => {
    mocks.isRecurlyConfigured.mockReturnValue(false);

    await expect(
      hasExactLiveSubscription("user_1", "nr-monthly"),
    ).resolves.toBe(false);
  });
});

describe("getExactLiveSubscriptionMap", () => {
  it("maps each plan code to its exact live status with a single lookup", async () => {
    const result = await getExactLiveSubscriptionMap("user_1", [
      "nr-monthly",
      "nr-annual",
    ]);

    expect(result).toEqual(
      new Map([
        ["nr-monthly", true],
        ["nr-annual", false],
      ]),
    );
    expect(mocks.listEach).toHaveBeenCalledTimes(1);
  });
});
