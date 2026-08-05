import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";

import {
  getCurrentUserSubscription,
  MissingBillingInfoError,
} from "@/lib/account/subscription";
import { apiError } from "@/lib/api/error";
import i18nConfig from "@/lib/i18n/config";
import { isRecurlyConfigured } from "@/lib/recurly/client";

initServerI18next(i18nConfig);

export async function GET() {
  const { t } = await getT("account-summary", { lng: "en" });
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  if (!isRecurlyConfigured()) {
    return NextResponse.json(
      { message: t("errors.notConfigured") },
      { status: 503 },
    );
  }

  try {
    const result = await getCurrentUserSubscription(userId);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error: unknown) {
    if (error instanceof MissingBillingInfoError) {
      // eslint-disable-next-line no-console
      console.error("GET /api/me/account: missing billing info", { error });
      return apiError("INTERNAL", t("errors.billingInfoMissing"), 500);
    }

    // eslint-disable-next-line no-console
    console.error("GET /api/me/account failed", { error });
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}
