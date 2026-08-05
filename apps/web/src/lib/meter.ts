import { z } from "zod";

import type { EntitlementSessionClaims } from "@/lib/entitlements";
import {
  DEFAULT_ENTITLEMENT_SCOPE,
  getEntitlement,
  getLeaseFreshness,
  hasActiveEntitlement,
} from "@/lib/entitlements";
import { resolveArticleGiftAccess } from "@/lib/gifts/resolve-article-gift-access";
import { getMeterStore } from "@/lib/meter-store";

export const FREE_QUOTA = 1;

export const meterUnlockRequestSchema = z.object({
  articleId: z.string().min(1).max(64),
  slug: z.string().min(1).max(96).optional(),
  bypassKey: z.string().min(1).max(4096).optional(),
  scope: z.string().min(1).default(DEFAULT_ENTITLEMENT_SCOPE),
});

export function getMeterMonth(date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;

  if (year == null || month == null) {
    throw new Error("Unable to derive meter month from date.");
  }

  return `${year}${month}`;
}

export const METER_ACCESS_VALUES = [
  "subscriber",
  "unlocked",
  "free_quota",
  "credit",
  "gifted",
  "denied",
] as const;

export type MeterAccess = (typeof METER_ACCESS_VALUES)[number];

export type MeterUnlockResult = {
  access: MeterAccess;
  freeRemaining?: number;
  creditsRemaining?: number;
};

async function resolveFreeRemaining(
  userId: string,
  month: string,
  freeQuota: number,
): Promise<number> {
  const unlocked = await getMeterStore().getUnlocked(userId, month);
  return Math.max(0, freeQuota - unlocked.size);
}

export async function unlockArticle(
  userId: string,
  articleId: string,
  claims: EntitlementSessionClaims,
  scope = DEFAULT_ENTITLEMENT_SCOPE,
  bypassKey?: string | null,
): Promise<MeterUnlockResult> {
  // Evaluate share/gift bypass keys as part of paywall status, before meter
  // accounting — same check used for anonymous gift links on the unlock route.
  if (bypassKey != null && resolveArticleGiftAccess({ bypassKey, articleId })) {
    return { access: "gifted" };
  }

  const now = Math.floor(Date.now() / 1000);

  if (hasActiveEntitlement(claims.ents?.[scope] ?? null, now)) {
    return { access: "subscriber" };
  }

  // A scope missing from an unexpired lease means the visitor genuinely lacks
  // it — the proxy already refreshes the lease on every request, and every
  // purchase/gift/webhook path rewrites it. Healing on "scope absent" instead
  // would hit Recurly and write Clerk metadata on every request by every
  // visitor who doesn't hold the code.
  if (getLeaseFreshness(claims.syncedAt, now) === "expired") {
    const { ent } = await getEntitlement(userId, claims, scope);
    if (hasActiveEntitlement(ent, now)) {
      return { access: "subscriber" };
    }
  }

  const month = getMeterMonth();
  const store = getMeterStore();
  const unlocked = await store.getUnlocked(userId, month);

  if (unlocked.has(articleId)) {
    return { access: "unlocked" };
  }

  const freeUnlocked = await store.tryUnlockFree(
    userId,
    month,
    articleId,
    FREE_QUOTA,
  );
  if (freeUnlocked) {
    return {
      access: "free_quota",
      freeRemaining: await resolveFreeRemaining(userId, month, FREE_QUOTA),
    };
  }

  const creditSpent = await store.trySpendCredit(userId, month, articleId);
  if (creditSpent) {
    return {
      access: "credit",
      creditsRemaining: await store.getCredits(userId),
    };
  }

  return {
    access: "denied",
    freeRemaining: 0,
    creditsRemaining: 0,
  };
}
