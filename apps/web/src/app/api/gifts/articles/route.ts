import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { parseEntitlementSessionClaims } from "@/lib/entitlements";
import {
  giftArticle,
  giftArticleRequestSchema,
} from "@/lib/gifts/gift-article";
import type { GiftArticleResult } from "@/lib/gifts/gift-article";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

function giftArticleHttpStatus(
  code: Extract<GiftArticleResult, { ok: false }>["code"],
): number {
  switch (code) {
    case "NOT_CONFIGURED":
      return 503;
    case "FORBIDDEN":
      return 403;
    case "RATE_LIMITED":
      return 429;
    case "VALIDATION_ERROR":
      return 400;
    default:
      return 500;
  }
}

export async function POST(request: NextRequest) {
  const { t: paymentT } = await getT("payment", { lng: "en" });
  const { t } = await getT("checkout", { lng: "en" });
  const { isAuthenticated, userId, sessionClaims } = await auth();

  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", paymentT("errors.unauthenticated"), 401);
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = giftArticleRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationFailed"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const result = await giftArticle(
    parsed.data,
    userId,
    parseEntitlementSessionClaims(sessionClaims),
  );

  if (!result.ok) {
    if (result.code === "NOT_CONFIGURED") {
      return NextResponse.json({ message: result.message }, { status: 503 });
    }

    return apiError(
      result.code,
      result.message,
      giftArticleHttpStatus(result.code),
      result.details,
    );
  }

  return NextResponse.json(result.response);
}
