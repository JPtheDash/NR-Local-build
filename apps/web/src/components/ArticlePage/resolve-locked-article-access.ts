import { auth } from "@clerk/nextjs/server";

import { parseEntitlementSessionClaims } from "@/lib/entitlements";
import { resolveArticleGiftAccess } from "@/lib/gifts/resolve-article-gift-access";
import { unlockArticle } from "@/lib/meter";

export type LockedArticleAccess =
  | { locked: false; reason: "bypass" | "meter" }
  | {
      locked: true;
      bannerVariant: "zeroArticlesLeft" | "createAccount";
      freeRemaining: number;
    };

function trimToUndefined(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed === "" || trimmed == null ? undefined : trimmed;
}

/**
 * Resolves whether a entitlement-locked article should still open for this
 * request via gift bypass or metered unlock, and which paywall banner to show
 * when it stays locked. The subscriber check must run against the article's own
 * required entitlement code, never the default scope, or an unrelated active
 * entitlement would open content the visitor isn't entitled to.
 */
export async function resolveLockedArticleAccess({
  articleId,
  requiredEntitlementCode,
  bypassKey: rawBypassKey,
}: {
  articleId: string;
  requiredEntitlementCode?: string | null;
  bypassKey?: string;
}): Promise<LockedArticleAccess> {
  const bypassKey = trimToUndefined(rawBypassKey);

  if (bypassKey != null && resolveArticleGiftAccess({ bypassKey, articleId })) {
    return { locked: false, reason: "bypass" };
  }

  const { isAuthenticated, userId, sessionClaims } = await auth();

  if (!isAuthenticated || userId == null) {
    return {
      locked: true,
      bannerVariant: "createAccount",
      freeRemaining: 0,
    };
  }

  const result = await unlockArticle(
    userId,
    articleId,
    parseEntitlementSessionClaims(sessionClaims),
    trimToUndefined(requiredEntitlementCode),
    bypassKey,
  );

  if (result.access === "denied") {
    return {
      locked: true,
      bannerVariant: "zeroArticlesLeft",
      freeRemaining: result.freeRemaining ?? 0,
    };
  }

  return { locked: false, reason: "meter" };
}
