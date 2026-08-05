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
  getABillingInfo: vi.fn(),
  getBillingInfo: vi.fn(),
  updateABillingInfo: vi.fn(),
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
    getABillingInfo: mocks.getABillingInfo,
    getBillingInfo: mocks.getBillingInfo,
    updateABillingInfo: mocks.updateABillingInfo,
  }),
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

import { updateBillingAddress } from "@/lib/billing/update-billing-address";

const subscription = {
  id: "sub_1",
  state: "active",
  plan: { code: "nr-print-annual" },
  billingInfoId: "bi_1",
  currentPeriodEndsAt: new Date("2026-03-14T00:00:00.000Z"),
};

const addressInput = {
  firstName: "Jane",
  lastName: "Doe",
  addressLine1: "One World Trade Center",
  addressLine2: "69th Flr",
  city: "New York",
  state: "NY",
  postalCode: "10007",
  country: "US" as const,
};

describe("updateBillingAddress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    mocks.isRecurlyConfigured.mockReturnValue(true);
    mocks.getRecurlyAccountId.mockResolvedValue("acc_1");
    mocks.listEach.mockImplementation(() => asyncIterableOf([subscription]));
    mocks.getABillingInfo.mockResolvedValue({
      id: "bi_1",
      address: {
        street1: "Old St",
        city: "Old City",
        region: "CA",
        postalCode: "90001",
        country: "US",
      },
    });
    mocks.updateABillingInfo.mockResolvedValue({
      id: "bi_1",
      address: {
        firstName: "Jane",
        lastName: "Doe",
        street1: "One World Trade Center",
        street2: "69th Flr",
        city: "New York",
        region: "NY",
        postalCode: "10007",
        country: "US",
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("updates the address on the subscription billing info", async () => {
    const result = await updateBillingAddress("user_1", "sub_1", {
      address: addressInput,
      idempotencyKey: "idk_1",
    });

    expect(mocks.updateABillingInfo).toHaveBeenCalledWith(
      "acc_1",
      "bi_1",
      {
        firstName: "Jane",
        lastName: "Doe",
        address: {
          street1: "One World Trade Center",
          street2: "69th Flr",
          city: "New York",
          region: "NY",
          postalCode: "10007",
          country: "US",
        },
      },
      { headers: { "Idempotency-Key": "idk_1" } },
    );
    expect(result).toEqual({
      ok: true,
      response: {
        billingAddress: {
          street1: "One World Trade Center",
          street2: "69th Flr",
          city: "New York",
          region: "NY",
          postalCode: "10007",
          country: "United States",
          lines: [
            "One World Trade Center",
            "69th Flr",
            "New York, NY, 10007",
            "United States",
          ],
        },
      },
    });
  });

  it("updates the requested subscription when the account has multiple subscriptions", async () => {
    const requestedSubscription = {
      ...subscription,
      id: "sub_2",
      billingInfoId: "bi_2",
    };
    mocks.listEach.mockImplementation(() =>
      asyncIterableOf([subscription, requestedSubscription]),
    );
    mocks.getABillingInfo.mockResolvedValue({
      id: "bi_2",
      address: {
        street1: "Old St",
        city: "Old City",
        region: "CA",
        postalCode: "90001",
        country: "US",
      },
    });

    await updateBillingAddress("user_1", "sub_2", {
      address: addressInput,
      idempotencyKey: "idk_1",
    });

    expect(mocks.getABillingInfo).toHaveBeenCalledWith("acc_1", "bi_2");
    expect(mocks.updateABillingInfo).toHaveBeenCalledWith(
      "acc_1",
      "bi_2",
      expect.any(Object),
      expect.any(Object),
    );
  });

  it("returns NOT_FOUND when billing info is missing", async () => {
    mocks.getABillingInfo.mockResolvedValue(null);

    const result = await updateBillingAddress("user_1", "sub_1", {
      address: addressInput,
      idempotencyKey: "idk_1",
    });

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "errors.billingInfoNotFound",
      httpStatus: 404,
    });
    expect(mocks.updateABillingInfo).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when the requested subscription is not owned", async () => {
    const result = await updateBillingAddress("user_1", "sub_foreign", {
      address: addressInput,
      idempotencyKey: "idk_1",
    });

    expect(result).toEqual({
      ok: false,
      code: "NOT_FOUND",
      message: "errors.subscriptionNotFound",
      httpStatus: 404,
    });
    expect(mocks.getABillingInfo).not.toHaveBeenCalled();
    expect(mocks.updateABillingInfo).not.toHaveBeenCalled();
  });
});
