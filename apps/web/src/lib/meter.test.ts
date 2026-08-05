import { beforeEach, describe, expect, it, vi } from "vitest";

import type * as Entitlements from "@/lib/entitlements";
import type { Entitlement, EntitlementSessionClaims } from "@/lib/entitlements";

const mockGetEntitlement = vi.hoisted(() => vi.fn());
const mockGetMeterStore = vi.hoisted(() => vi.fn());
const mockResolveArticleGiftAccess = vi.hoisted(() => vi.fn());

// Only the Recurly/Clerk-backed `getEntitlement` is stubbed, so the real
// `hasActiveEntitlement` and `DEFAULT_ENTITLEMENT_SCOPE` stay under test.
vi.mock("@/lib/entitlements", async (importOriginal) => ({
  ...(await importOriginal<typeof Entitlements>()),
  getEntitlement: mockGetEntitlement,
}));

vi.mock("@/lib/meter-store", () => ({
  getMeterStore: mockGetMeterStore,
}));

vi.mock("@/lib/gifts/resolve-article-gift-access", () => ({
  resolveArticleGiftAccess: mockResolveArticleGiftAccess,
}));

import { unlockArticle } from "./meter";

const granted = (secondsFromNow: number): Entitlement => ({
  status: "granted",
  exp: Math.floor(Date.now() / 1000) + secondsFromNow,
});

const nowSeconds = () => Math.floor(Date.now() / 1000);

// The proxy refreshes the lease on every request, so a live request carries a
// lease well inside its window; `syncedAt` older than LEASE_HOURS is expired.
const dcaOnlyClaims = (): EntitlementSessionClaims => ({
  ents: { dca: granted(3600) },
  syncedAt: nowSeconds(),
});

const expiredDcaOnlyClaims = (): EntitlementSessionClaims => ({
  ents: { dca: granted(3600) },
  syncedAt: nowSeconds() - 9 * 3600,
});

const meterStore = {
  getUnlocked: vi.fn(),
  tryUnlockFree: vi.fn(),
  getCredits: vi.fn(),
  trySpendCredit: vi.fn(),
  grantCredits: vi.fn(),
};

beforeEach(() => {
  meterStore.getUnlocked.mockReset().mockResolvedValue(new Set<string>());
  meterStore.tryUnlockFree.mockReset().mockResolvedValue(false);
  meterStore.getCredits.mockReset().mockResolvedValue(0);
  meterStore.trySpendCredit.mockReset().mockResolvedValue(false);
  meterStore.grantCredits.mockReset().mockResolvedValue(false);

  mockGetMeterStore.mockReset().mockReturnValue(meterStore);
  mockGetEntitlement.mockReset().mockResolvedValue({
    ent: null,
    healed: false,
  });
  mockResolveArticleGiftAccess.mockReset().mockReturnValue(false);
});

describe("unlockArticle", () => {
  it("does not treat a dca-only user as a subscriber to a non-dca article", async () => {
    meterStore.getUnlocked
      .mockResolvedValueOnce(new Set<string>())
      .mockResolvedValueOnce(new Set(["article-1"]));
    meterStore.tryUnlockFree.mockResolvedValue(true);

    await expect(
      unlockArticle("user_1", "article-1", dcaOnlyClaims(), "nrplus"),
    ).resolves.toEqual({ access: "free_quota", freeRemaining: 0 });
  });

  it("does not re-read entitlements when the lease is still unexpired", async () => {
    meterStore.tryUnlockFree.mockResolvedValue(true);

    await expect(
      unlockArticle("user_1", "article-1", dcaOnlyClaims(), "nrplus"),
    ).resolves.toMatchObject({ access: "free_quota" });

    expect(mockGetEntitlement).not.toHaveBeenCalled();
  });

  it("re-reads entitlements once the lease itself has expired", async () => {
    const claims = expiredDcaOnlyClaims();
    meterStore.tryUnlockFree.mockResolvedValue(true);

    await expect(
      unlockArticle("user_1", "article-1", claims, "nrplus"),
    ).resolves.toMatchObject({ access: "free_quota" });

    expect(mockGetEntitlement).toHaveBeenCalledWith("user_1", claims, "nrplus");
  });

  it("denies a dca-only user a non-dca article once the meter is exhausted", async () => {
    await expect(
      unlockArticle("user_1", "article-1", dcaOnlyClaims(), "nrplus"),
    ).resolves.toEqual({
      access: "denied",
      freeRemaining: 0,
      creditsRemaining: 0,
    });
  });

  it("treats a user holding the article's required code as a subscriber", async () => {
    await expect(
      unlockArticle(
        "user_1",
        "article-1",
        { ents: { nrplus: granted(3600) } },
        "nrplus",
      ),
    ).resolves.toEqual({ access: "subscriber" });

    expect(meterStore.getUnlocked).not.toHaveBeenCalled();
    expect(meterStore.tryUnlockFree).not.toHaveBeenCalled();
    expect(meterStore.trySpendCredit).not.toHaveBeenCalled();
  });

  it("treats a healed lease carrying the required code as a subscriber", async () => {
    mockGetEntitlement.mockResolvedValue({ ent: granted(3600), healed: true });

    await expect(
      unlockArticle("user_1", "article-1", expiredDcaOnlyClaims(), "nrplus"),
    ).resolves.toEqual({ access: "subscriber" });

    expect(meterStore.tryUnlockFree).not.toHaveBeenCalled();
  });

  it("still treats a dca holder as a subscriber when no scope is given", async () => {
    await expect(
      unlockArticle("user_1", "article-1", dcaOnlyClaims()),
    ).resolves.toEqual({ access: "subscriber" });
  });

  it("returns gifted access for a valid bypass key before any entitlement check", async () => {
    mockResolveArticleGiftAccess.mockReturnValue(true);

    await expect(
      unlockArticle("user_1", "article-1", {}, "nrplus", "good-key"),
    ).resolves.toEqual({ access: "gifted" });

    expect(mockGetEntitlement).not.toHaveBeenCalled();
  });
});
