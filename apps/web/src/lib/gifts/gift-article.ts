import { clerkClient } from "@clerk/nextjs/server";
import { getT } from "next-i18next/server";
import { z } from "zod";

import { env } from "@/env";
import { getAppUrl } from "@/lib/app-url";
import { guestCustomerId } from "@/lib/customerio/client";
import { dbStore } from "@/lib/db/store";
import { sendGiftArticleEmail } from "@/lib/email";
import type { EntitlementSessionClaims } from "@/lib/entitlements";
import {
  DEFAULT_ENTITLEMENT_SCOPE,
  getEntitlement,
  hasActiveEntitlement,
} from "@/lib/entitlements";
import {
  ARTICLE_GIFT_TOKEN_TTL_SECONDS,
  buildGiftArticleUrl,
} from "@/lib/gifts/article-gift-token";
import { getMeterMonth } from "@/lib/meter";
import { mintBypassKey } from "@/lib/paywall-bypass";
import type { ErrorCode } from "@/lib/recurly/errors";

export const ARTICLE_GIFT_MONTHLY_QUOTA = 5;

export const giftArticleRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .pipe(z.email()),
  articleId: z.string().min(1).max(64),
  articlePath: z.string().trim().min(1).max(300),
  title: z.string().trim().min(1).max(500).optional(),
});

export type GiftArticleRequest = z.infer<typeof giftArticleRequestSchema>;

export type GiftArticleSuccessResponse = {
  id: number;
  recipientEmail: string;
  articleUrl: string;
  remaining: number;
};

type GiftArticleFailureCode = ErrorCode | "NOT_CONFIGURED";

export type GiftArticleResult =
  | { ok: true; response: GiftArticleSuccessResponse }
  | {
      ok: false;
      code: GiftArticleFailureCode;
      message: string;
      details?: Record<string, unknown>;
    };

function gifterDisplayName(user: {
  fullName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  primaryEmailAddress?: { emailAddress?: string | null } | null;
}): string {
  if (user.fullName != null && user.fullName.trim().length > 0) {
    return user.fullName.trim();
  }

  const parts = [user.firstName, user.lastName]
    .filter((part): part is string => part != null && part.trim().length > 0)
    .map((part) => part.trim());

  if (parts.length > 0) {
    return parts.join(" ");
  }

  return (
    user.primaryEmailAddress?.emailAddress ?? "A National Review subscriber"
  );
}

async function requireNrPlusSubscriber(
  userId: string,
  claims: EntitlementSessionClaims,
): Promise<boolean> {
  const now = Math.floor(Date.now() / 1000);
  const cached = claims.ents?.[DEFAULT_ENTITLEMENT_SCOPE] ?? null;

  if (hasActiveEntitlement(cached, now)) {
    return true;
  }

  const { ent } = await getEntitlement(
    userId,
    claims,
    DEFAULT_ENTITLEMENT_SCOPE,
  );
  return hasActiveEntitlement(ent, now);
}

export async function giftArticle(
  input: GiftArticleRequest,
  userId: string,
  claims: EntitlementSessionClaims,
): Promise<GiftArticleResult> {
  const { t } = await getT("checkout", { lng: "en" });
  const { t: tToolbar } = await getT("article-toolbar", { lng: "en" });

  if (env.DATABASE_URL == null || env.DATABASE_URL.length === 0) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
    };
  }

  if (
    env.PAYWALL_BYPASS_SECRET == null ||
    env.PAYWALL_BYPASS_SECRET.length === 0
  ) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
    };
  }

  const isSubscriber = await requireNrPlusSubscriber(userId, claims);
  if (!isSubscriber) {
    return {
      ok: false,
      code: "FORBIDDEN",
      message: tToolbar("errors.articleGiftRequiresNrPlus"),
    };
  }

  const meterMonth = getMeterMonth();
  const sentThisMonth = await dbStore.articleGifts.countForUserMonth(
    userId,
    meterMonth,
  );

  if (sentThisMonth >= ARTICLE_GIFT_MONTHLY_QUOTA) {
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: tToolbar("errors.articleGiftQuotaExceeded"),
      details: {
        limit: ARTICLE_GIFT_MONTHLY_QUOTA,
        remaining: 0,
      },
    };
  }

  const clerk = await clerkClient();
  const user = await clerk.users.getUser(userId);
  const gifterName = gifterDisplayName(user);

  const nowSeconds = Math.floor(Date.now() / 1000);
  const expiresAt = new Date(
    (nowSeconds + ARTICLE_GIFT_TOKEN_TTL_SECONDS) * 1000,
  );

  const bypassKey = mintBypassKey(input.articleId);
  const articleUrl = buildGiftArticleUrl(
    getAppUrl(),
    input.articlePath,
    bypassKey,
  );

  if (articleUrl == null) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: tToolbar("errors.articleGiftInvalidArticle"),
    };
  }

  const id = await dbStore.articleGifts.insert({
    clerkUserId: userId,
    recipientEmail: input.email,
    articleId: input.articleId,
    // Column predates the switch to client-supplied paths; it now records
    // the gifted article's path rather than a bare slug.
    articleSlug: input.articlePath,
    meterMonth,
    expiresAt,
  });

  await sendGiftArticleEmail({
    recipientEmail: input.email,
    customerId: guestCustomerId(input.email),
    gifterName,
    articleUrl,
    articleTitle: input.title,
    deduplicateId: `${id}:gift_article`,
  });

  return {
    ok: true,
    response: {
      id,
      recipientEmail: input.email,
      articleUrl,
      remaining: ARTICLE_GIFT_MONTHLY_QUOTA - sentThisMonth - 1,
    },
  };
}
