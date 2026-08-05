import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetRecurlyAccountId = vi.hoisted(() => vi.fn());
const mockGetRecurlyClient = vi.hoisted(() => vi.fn());
const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
const mockClerkClient = vi.hoisted(() => vi.fn());

vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mockGetRecurlyAccountId,
}));

vi.mock("@/lib/recurly/client", () => ({
  getRecurlyClient: mockGetRecurlyClient,
  isRecurlyConfigured: mockIsRecurlyConfigured,
}));

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

import {
  DEFAULT_ENTITLEMENT_SCOPE,
  getEntitlement,
  getEntitlements,
  getLeaseFreshness,
  hasActiveEntitlement,
  hasGrantedEntitlementCode,
  LEASE_HOURS,
  normalizeEntitlementCodeSet,
  parseEntitlementSessionClaims,
  renewLease,
  writeLease,
} from "@/lib/entitlements";

function pagerFor(codes: readonly string[]) {
  return {
    each: function* each() {
      for (const code of codes) {
        yield { customerPermission: { code } };
      }
    },
  };
}

beforeEach(() => {
  mockGetRecurlyAccountId.mockReset();
  mockGetRecurlyClient.mockReset();
  mockIsRecurlyConfigured.mockReset();
  mockClerkClient.mockReset();
});

describe("hasActiveEntitlement", () => {
  it("is false for null", () => {
    expect(hasActiveEntitlement(null, 1000)).toBe(false);
  });

  it("is false once exp has passed", () => {
    expect(hasActiveEntitlement({ status: "granted", exp: 1000 }, 1000)).toBe(
      false,
    );
  });

  it("is true while unexpired and granted", () => {
    expect(hasActiveEntitlement({ status: "granted", exp: 1001 }, 1000)).toBe(
      true,
    );
  });
});

describe("hasGrantedEntitlementCode", () => {
  it("is false when the code set is undefined", () => {
    expect(hasGrantedEntitlementCode(undefined, "dca")).toBe(false);
  });

  it("is false when the required code is not in the set", () => {
    expect(hasGrantedEntitlementCode("none", "dca")).toBe(false);
  });

  it("is true when the required code is the only granted code", () => {
    expect(hasGrantedEntitlementCode("dca", "dca")).toBe(true);
  });

  it("is true when the required code is one of several granted codes", () => {
    expect(hasGrantedEntitlementCode("dca-nrplus", "nrplus")).toBe(true);
  });
});

describe("normalizeEntitlementCodeSet", () => {
  const now = 1_000_000;

  it("defaults to none with no ents", () => {
    expect(normalizeEntitlementCodeSet(undefined, now)).toBe("none");
  });

  it("defaults to none when every entitlement has expired", () => {
    expect(
      normalizeEntitlementCodeSet(
        { dca: { status: "granted", exp: now - 1 } },
        now,
      ),
    ).toBe("none");
  });

  it("lowercases a granted code", () => {
    expect(
      normalizeEntitlementCodeSet(
        { DCA: { status: "granted", exp: now + 1000 } },
        now,
      ),
    ).toBe("dca");
  });

  it("sorts multiple codes so order doesn't create duplicate cache entries", () => {
    const ents = {
      sports: { status: "granted" as const, exp: now + 1000 },
      dca: { status: "granted" as const, exp: now + 1000 },
    };

    expect(normalizeEntitlementCodeSet(ents, now)).toBe("dca-sports");
  });
});

describe("getLeaseFreshness", () => {
  const now = 1_000_000;

  it("is expired when there is no syncedAt at all", () => {
    expect(getLeaseFreshness(undefined, now)).toBe("expired");
  });

  it("is expired once past the lease window", () => {
    expect(getLeaseFreshness(now - (LEASE_HOURS + 1) * 3600, now)).toBe(
      "expired",
    );
  });

  it("is in the renewal window during the last hour before expiry", () => {
    expect(getLeaseFreshness(now - LEASE_HOURS * 3600 + 1800, now)).toBe(
      "renew",
    );
  });

  it("is fresh well before the renewal window", () => {
    expect(getLeaseFreshness(now, now)).toBe("fresh");
  });
});

describe("parseEntitlementSessionClaims", () => {
  it("returns empty claims for malformed input", () => {
    expect(parseEntitlementSessionClaims({ ents: "not-a-record" })).toEqual({});
  });

  it("reads the legacy flat shape", () => {
    expect(
      parseEntitlementSessionClaims({
        ents: { dca: { status: "granted", exp: 100 } },
        syncedAt: 50,
      }),
    ).toEqual({
      ents: { dca: { status: "granted", exp: 100 } },
      syncedAt: 50,
    });
  });

  it("prefers the namespaced paywall shape over the flat shape", () => {
    expect(
      parseEntitlementSessionClaims({
        ents: { dca: { status: "granted", exp: 100 } },
        syncedAt: 50,
        paywall: {
          ents: { dca: { status: "granted", exp: 200 } },
          syncedAt: 150,
        },
      }),
    ).toEqual({
      ents: { dca: { status: "granted", exp: 200 } },
      syncedAt: 150,
    });
  });
});

describe("writeLease", () => {
  it("writes an empty lease when the user has no Recurly account", async () => {
    mockGetRecurlyAccountId.mockResolvedValue(null);
    const updateUser = vi.fn();
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({ publicMetadata: {} }),
        updateUser,
      },
    });

    const lease = await writeLease("user_1");

    expect(lease.ents).toEqual({});
    expect(updateUser).toHaveBeenCalledWith("user_1", {
      publicMetadata: { ents: {}, syncedAt: lease.syncedAt },
    });
  });

  it("maps each granted entitlement's customerPermission.code into the lease", async () => {
    mockGetRecurlyAccountId.mockResolvedValue("account_1");
    mockGetRecurlyClient.mockReturnValue({
      listEntitlements: () => pagerFor(["dca"]),
    });
    const updateUser = vi.fn();
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({ publicMetadata: {} }),
        updateUser,
      },
    });

    const lease = await writeLease("user_1");

    expect(Object.keys(lease.ents)).toEqual(["dca"]);
    expect(lease.ents.dca.status).toBe("granted");
    expect(lease.ents.dca.exp).toBeGreaterThan(lease.syncedAt);
  });
});

describe("getEntitlement", () => {
  it("returns the cached entitlement without healing when still fresh", async () => {
    const now = Math.floor(Date.now() / 1000);
    const claims = {
      ents: { dca: { status: "granted" as const, exp: now + 3600 } },
    };

    const result = await getEntitlement("user_1", claims, "dca");

    expect(result).toEqual({ ent: claims.ents.dca, healed: false });
    expect(mockGetRecurlyAccountId).not.toHaveBeenCalled();
  });

  it("heals via writeLease when the cached entry is stale and Recurly is configured", async () => {
    mockIsRecurlyConfigured.mockReturnValue(true);
    mockGetRecurlyAccountId.mockResolvedValue("account_1");
    mockGetRecurlyClient.mockReturnValue({
      listEntitlements: () => pagerFor(["dca"]),
    });
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({ publicMetadata: {} }),
        updateUser: vi.fn(),
      },
    });

    const result = await getEntitlement(
      "user_1",
      { ents: {} },
      DEFAULT_ENTITLEMENT_SCOPE,
    );

    expect(result.healed).toBe(true);
    expect(result.ent?.status).toBe("granted");
  });
});

describe("getEntitlements", () => {
  it("returns the cached map without healing when every entry is fresh", async () => {
    const now = Math.floor(Date.now() / 1000);
    const ents = { dca: { status: "granted" as const, exp: now + 3600 } };

    const result = await getEntitlements("user_1", { ents });

    expect(result).toEqual({ ents, healed: false });
    expect(mockGetRecurlyAccountId).not.toHaveBeenCalled();
  });
});

describe("renewLease", () => {
  it("dedupes concurrent renewals for the same user into one writeLease call", async () => {
    mockGetRecurlyAccountId.mockResolvedValue("account_1");
    mockGetRecurlyClient.mockReturnValue({
      listEntitlements: () => pagerFor(["dca"]),
    });
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({ publicMetadata: {} }),
        updateUser: vi.fn(),
      },
    });

    const [first, second] = await Promise.all([
      renewLease("user_1"),
      renewLease("user_1"),
    ]);

    expect(first).toBe(second);
    expect(mockGetRecurlyAccountId).toHaveBeenCalledTimes(1);
  });
});
