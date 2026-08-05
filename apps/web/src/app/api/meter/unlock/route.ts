import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { parseEntitlementSessionClaims } from "@/lib/entitlements";
import { resolveArticleGiftAccess } from "@/lib/gifts/resolve-article-gift-access";
import i18nConfig from "@/lib/i18n/config";
import { meterUnlockRequestSchema, unlockArticle } from "@/lib/meter";

initServerI18next(i18nConfig);

export async function POST(request: NextRequest) {
  const { t: paymentT } = await getT("payment", { lng: "en" });
  const { t } = await getT("checkout", { lng: "en" });

  const body: unknown = await request.json().catch(() => null);
  const parsed = meterUnlockRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationFailed"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  // Gift / share `?bypass_key=` links must work without a subscription or an
  // account. Prefer evaluating this during page-load paywall status; keep the
  // pre-auth check here so anonymous recipients can still unlock via this API.
  if (parsed.data.bypassKey != null) {
    const gifted = resolveArticleGiftAccess({
      bypassKey: parsed.data.bypassKey,
      articleId: parsed.data.articleId,
    });

    if (gifted) {
      return NextResponse.json({ access: "gifted" as const });
    }
  }

  const { isAuthenticated, userId, sessionClaims } = await auth();

  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", paymentT("errors.unauthenticated"), 401);
  }

  const result = await unlockArticle(
    userId,
    parsed.data.articleId,
    parseEntitlementSessionClaims(sessionClaims),
    parsed.data.scope,
    parsed.data.bypassKey,
  );

  return NextResponse.json(result);
}
