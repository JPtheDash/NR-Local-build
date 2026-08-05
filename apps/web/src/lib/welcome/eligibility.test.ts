import { beforeEach, describe, expect, it, vi } from "vitest";

const mockClerkClient = vi.hoisted(() => vi.fn());
const mockGetRecurlyAccountId = vi.hoisted(() => vi.fn());
const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
const mockListAccountSubscriptions = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mockGetRecurlyAccountId,
}));

vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
  getRecurlyClient: () => ({
    listAccountSubscriptions: mockListAccountSubscriptions,
  }),
}));

import { resolveWelcomeEmailKind } from "@/lib/welcome/eligibility";

function mockSubscriptionPager(subscriptions: unknown[]) {
  return {
    *each() {
      for (const subscription of subscriptions) {
        yield subscription;
      }
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockIsRecurlyConfigured.mockReturnValue(true);
  mockClerkClient.mockResolvedValue({
    users: {
      getUser: vi.fn().mockResolvedValue({ passwordEnabled: false }),
    },
  });
});

describe("resolveWelcomeEmailKind", () => {
  it("returns gift when the account has an active gift subscription", async () => {
    mockGetRecurlyAccountId.mockResolvedValue("acct_recipient");
    mockListAccountSubscriptions.mockReturnValue(
      mockSubscriptionPager([
        {
          state: "active",
          plan: { code: "nr-gift-monthly" },
        },
      ]),
    );

    await expect(resolveWelcomeEmailKind("user_recipient")).resolves.toBe(
      "gift",
    );
  });

  it("returns password_setup for guest accounts without a password", async () => {
    mockGetRecurlyAccountId.mockResolvedValue("acct_guest");
    mockListAccountSubscriptions.mockReturnValue(mockSubscriptionPager([]));

    await expect(resolveWelcomeEmailKind("user_guest")).resolves.toBe(
      "password_setup",
    );
  });

  it("returns null when the account is not eligible", async () => {
    mockGetRecurlyAccountId.mockResolvedValue(null);
    mockListAccountSubscriptions.mockReturnValue(mockSubscriptionPager([]));
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({ passwordEnabled: true }),
      },
    });

    await expect(resolveWelcomeEmailKind("user_existing")).resolves.toBeNull();
  });
});
