import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetRecurlyAccountId = vi.hoisted(() => vi.fn());
const mockWriteLease = vi.hoisted(() => vi.fn());
const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
const mockListAccountSubscriptions = vi.hoisted(() => vi.fn());
const mockClerkClient = vi.hoisted(() => vi.fn());

const mockUpdateUser = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

vi.mock("@/lib/identity", async (importOriginal) => ({
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
  ...((await importOriginal()) as Record<string, unknown>),
  getRecurlyAccountId: mockGetRecurlyAccountId,
}));

vi.mock("@/lib/entitlements", () => ({
  writeLease: mockWriteLease,
}));

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
  getRecurlyClient: () => ({
    listAccountSubscriptions: mockListAccountSubscriptions,
  }),
}));

import { claimGift } from "@/lib/gifts/claim";

const activeGiftSubscription = {
  id: "sub_gift_123",
  state: "active",
  plan: { code: "nr-gift-monthly" },
  currentPeriodEndsAt: new Date("2027-01-01T00:00:00.000Z"),
};

function mockClerkUser(metadata: { giftClaimedAt?: number } = {}): void {
  mockUpdateUser.mockResolvedValue({});

  mockClerkClient.mockResolvedValue({
    users: {
      getUser: vi.fn().mockResolvedValue({
        privateMetadata: metadata,
        primaryEmailAddress: { emailAddress: "recipient@example.com" },
      }),
      updateUser: mockUpdateUser,
    },
  });
}

function mockSubscriptions(subscriptions: unknown[]): void {
  mockListAccountSubscriptions.mockReturnValue({
    *each() {
      for (const subscription of subscriptions) {
        yield subscription;
      }
    },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockIsRecurlyConfigured.mockReturnValue(true);
  mockGetRecurlyAccountId.mockResolvedValue("acc_recipient");
  mockWriteLease.mockResolvedValue(void 0);
  mockClerkUser();
  mockSubscriptions([activeGiftSubscription]);
});

describe("claimGift", () => {
  it("returns NOT_CONFIGURED when Recurly is unavailable", async () => {
    mockIsRecurlyConfigured.mockReturnValue(false);

    const result = await claimGift("user_recipient");

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("NOT_CONFIGURED");
    expect(result.httpStatus).toBe(503);
  });

  it("returns ALREADY_CLAIMED when the one-time claim flag is set", async () => {
    mockClerkUser({ giftClaimedAt: 1_700_000_000 });

    const result = await claimGift("user_recipient");

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("ALREADY_CLAIMED");
    expect(result.httpStatus).toBe(409);
    expect(mockWriteLease).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when the recipient has no Recurly account", async () => {
    mockGetRecurlyAccountId.mockResolvedValue(null);

    const result = await claimGift("user_recipient");

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("NOT_FOUND");
    expect(result.httpStatus).toBe(404);
  });

  it("returns NOT_FOUND when no active gift subscription exists", async () => {
    mockSubscriptions([
      {
        id: "sub_plan_123",
        state: "active",
        plan: { code: "nr-monthly" },
        currentPeriodEndsAt: new Date("2027-01-01T00:00:00.000Z"),
      },
    ]);

    const result = await claimGift("user_recipient");

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("NOT_FOUND");
    expect(result.httpStatus).toBe(404);
  });

  it("returns NOT_FOUND when the recipient has no email address", async () => {
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({
          privateMetadata: {},
          primaryEmailAddress: null,
        }),
        updateUser: mockUpdateUser,
      },
    });

    const result = await claimGift("user_recipient");

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("NOT_FOUND");
    expect(result.message).toBe("No email address was found for this account.");
    expect(mockWriteLease).not.toHaveBeenCalled();
  });

  it("claims the gift, writes the lease, and marks the claim flag", async () => {
    const result = await claimGift("user_recipient");

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.response).toEqual({
      subscriptionId: "sub_gift_123",
      plan: "nr-gift-monthly",
      accessUntil: Math.floor(
        new Date("2027-01-01T00:00:00.000Z").getTime() / 1000,
      ),
    });
    expect(mockWriteLease).toHaveBeenCalledWith("user_recipient");
    expect(mockUpdateUser).toHaveBeenCalledOnce();
    expect(mockUpdateUser.mock.calls[0]?.[0]).toBe("user_recipient");
    const claimedAt = (
      mockUpdateUser.mock.calls[0]?.[1] as {
        privateMetadata: { giftClaimedAt: number };
      }
    ).privateMetadata.giftClaimedAt;
    expect(claimedAt).toBeTypeOf("number");
  });

  it("still succeeds when writeLease fails", async () => {
    mockWriteLease.mockRejectedValue(new Error("lease write failed"));

    const result = await claimGift("user_recipient");

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.response.subscriptionId).toBe("sub_gift_123");
  });
});
