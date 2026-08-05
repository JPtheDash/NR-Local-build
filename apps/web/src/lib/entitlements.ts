import { clerkClient } from "@clerk/nextjs/server";
import { z } from "zod";

import { getRecurlyAccountId } from "@/lib/identity";
import { getRecurlyClient, isRecurlyConfigured } from "@/lib/recurly/client";

export const LEASE_HOURS = 8;
const RENEW_WINDOW_SECONDS = 60 * 60;

export type EntitlementStatus = "granted";

export type Entitlement = {
  status: EntitlementStatus;
  exp: number;
};

export type EntitlementLease = {
  ents: Record<string, Entitlement>;
  syncedAt: number;
};

export type EntitlementSessionClaims = {
  ents?: Record<string, Entitlement>;
  syncedAt?: number;
};

export type GetEntitlementResult = {
  ent: Entitlement | null;
  healed: boolean;
};

export type GetEntitlementsResult = {
  ents: Record<string, Entitlement>;
  healed: boolean;
};

export type LeaseFreshness = "fresh" | "renew" | "expired";

export const DEFAULT_ENTITLEMENT_SCOPE = "dca";

const entitlementSchema = z.object({
  status: z.literal("granted"),
  exp: z.number(),
});

// Raw Clerk claims may carry the legacy flat `ents`/`syncedAt` keys (today's
// live JWT template) and/or the newer namespaced `paywall.ents`/
// `paywall.syncedAt` keys (added alongside, not replacing, the flat keys, so
// the Clerk dashboard template change and this deploy can land in either
// order with no lockout window). The namespaced shape wins when present.
const rawEntitlementSessionClaimsSchema = z.object({
  ents: z.record(z.string(), entitlementSchema).optional(),
  syncedAt: z.number().optional(),
  paywall: z
    .object({
      ents: z.record(z.string(), entitlementSchema).optional(),
      syncedAt: z.number().optional(),
    })
    .optional(),
});

async function listGrantedEntitlementCodes(
  accountId: string,
): Promise<Set<string>> {
  const client = getRecurlyClient();
  const pager = client.listEntitlements(accountId);
  const codes = new Set<string>();

  for await (const entitlement of pager.each()) {
    const code = entitlement.customerPermission?.code;
    if (code != null) {
      codes.add(code);
    }
  }

  return codes;
}

function computeEntitlements(
  codes: ReadonlySet<string>,
  now: number,
): Record<string, Entitlement> {
  const exp = now + LEASE_HOURS * 3600;
  const ents: Record<string, Entitlement> = {};

  for (const code of codes) {
    ents[code] = { status: "granted", exp };
  }

  return ents;
}

export async function writeLease(
  clerkUserId: string,
): Promise<EntitlementLease> {
  const now = Math.floor(Date.now() / 1000);
  const accountId = await getRecurlyAccountId(clerkUserId);
  const ents =
    accountId == null
      ? {}
      : computeEntitlements(await listGrantedEntitlementCodes(accountId), now);

  const lease: EntitlementLease = { ents, syncedAt: now };
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);

  await client.users.updateUser(clerkUserId, {
    publicMetadata: {
      ...user.publicMetadata,
      ents: lease.ents,
      syncedAt: lease.syncedAt,
    },
  });

  return lease;
}

function readEntitlementFromClaims(
  claims: EntitlementSessionClaims,
  scope: string,
): Entitlement | null {
  return claims.ents?.[scope] ?? null;
}

export function parseEntitlementSessionClaims(
  claims: unknown,
): EntitlementSessionClaims {
  const parsed = rawEntitlementSessionClaimsSchema.safeParse(claims);
  if (!parsed.success) {
    return {};
  }

  const { ents, syncedAt, paywall } = parsed.data;
  return {
    ents: paywall?.ents ?? ents,
    syncedAt: paywall?.syncedAt ?? syncedAt,
  };
}

export function hasActiveEntitlement(
  entitlement: Entitlement | null,
  now: number,
): boolean {
  return entitlement?.status === "granted" && entitlement.exp > now;
}

function isLeaseFresh(claims: EntitlementSessionClaims, now: number): boolean {
  const { ents } = claims;
  if (ents == null || Object.keys(ents).length === 0) {
    return false;
  }

  return Object.values(ents).every((entitlement) => entitlement.exp > now);
}

export async function getEntitlement(
  clerkUserId: string,
  claims: EntitlementSessionClaims,
  scope = DEFAULT_ENTITLEMENT_SCOPE,
): Promise<GetEntitlementResult> {
  const now = Math.floor(Date.now() / 1000);
  const cached = readEntitlementFromClaims(claims, scope);

  if (cached != null && cached.exp > now) {
    return { ent: cached, healed: false };
  }

  if (!isRecurlyConfigured()) {
    return { ent: cached, healed: false };
  }

  const lease = await renewLease(clerkUserId);
  const ent = lease.ents[scope] ?? null;
  return { ent, healed: true };
}

export async function getEntitlements(
  clerkUserId: string,
  claims: EntitlementSessionClaims,
): Promise<GetEntitlementsResult> {
  const now = Math.floor(Date.now() / 1000);
  const ents = claims.ents ?? {};

  if (isLeaseFresh(claims, now)) {
    return { ents, healed: false };
  }

  if (!isRecurlyConfigured()) {
    return { ents, healed: false };
  }

  const lease = await writeLease(clerkUserId);
  return { ents: lease.ents, healed: true };
}

// --- Proxy-specific helpers -------------------------------------------------
//
// The proxy runs on (almost) every request, so it needs a pure/sync way to
// turn a visitor's claims into a canonical, cacheable entitlement-code set,
// plus a way to decide whether a lease needs renewing/healing before routing.

/**
 * Filters a visitor's granted entitlement codes down to the unexpired set,
 * lowercases and sorts them, and joins them with `-` so `nrplus-sports` and
 * `sports-nrplus` are one cache entry. Anonymous or unentitled visitors
 * normalize to `"none"`. Codes come exclusively from `writeLease` (which
 * reads them straight from Recurly's own configured entitlements) into
 * Clerk `publicMetadata`, which only the backend can write — a visitor can
 * never inject an arbitrary code into their own claims — so no separate
 * whitelist is needed here; whatever Recurly says is granted is trusted.
 */
export function normalizeEntitlementCodeSet(
  ents: Record<string, Entitlement> | undefined,
  now: number,
): string {
  if (ents == null) {
    return "none";
  }

  const codes = new Set(
    Object.keys(ents)
      .filter((code) => hasActiveEntitlement(ents[code] ?? null, now))
      .map((code) => code.toLowerCase()),
  );

  return codes.size === 0
    ? "none"
    : [...codes].toSorted((a, b) => a.localeCompare(b)).join("-");
}

/** Checks a normalized `-`-joined entitlement code set for a required code. */
export function hasGrantedEntitlementCode(
  codeSet: string | undefined,
  code: string,
): boolean {
  return (codeSet?.split("-") ?? []).includes(code);
}

/**
 * Compares a lease's `syncedAt` against `LEASE_HOURS`/the renewal window to
 * decide whether the proxy can route on it as-is, should fire a background
 * renewal, or must heal synchronously before routing. A missing `syncedAt`
 * (no lease at all yet for an authenticated user) is treated as expired.
 */
export function getLeaseFreshness(
  syncedAt: number | undefined,
  now: number,
): LeaseFreshness {
  if (syncedAt == null) {
    return "expired";
  }

  const exp = syncedAt + LEASE_HOURS * 3600;
  if (now >= exp) {
    return "expired";
  }
  if (now >= exp - RENEW_WINDOW_SECONDS) {
    return "renew";
  }
  return "fresh";
}

const inFlightLeaseRenewals = new Map<string, Promise<EntitlementLease>>();

/**
 * Thin wrapper around `writeLease` with in-flight dedupe, so concurrent
 * requests from the same user during the proxy's renewal window (or a
 * synchronous heal) don't each fire a redundant Recurly call.
 */
export function renewLease(clerkUserId: string): Promise<EntitlementLease> {
  const inFlight = inFlightLeaseRenewals.get(clerkUserId);
  if (inFlight != null) {
    return inFlight;
  }

  const promise = writeLease(clerkUserId).finally(() => {
    inFlightLeaseRenewals.delete(clerkUserId);
  });
  inFlightLeaseRenewals.set(clerkUserId, promise);
  return promise;
}
