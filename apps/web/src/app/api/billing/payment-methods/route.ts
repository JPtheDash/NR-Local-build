import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";

import { apiError } from "@/lib/api/error";
import { listStoredPaymentMethods } from "@/lib/billing/payment-methods";
import i18nConfig from "@/lib/i18n/config";
import { isRecurlyConfigured } from "@/lib/recurly/client";

initServerI18next(i18nConfig);

export async function GET() {
  const { t } = await getT("payment", { lng: "en" });
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  if (!isRecurlyConfigured()) {
    return NextResponse.json(
      { message: t("errors.notConfigured") },
      { status: 503 },
    );
  }

  try {
    const paymentMethods = await listStoredPaymentMethods(userId);
    return NextResponse.json(
      { paymentMethods },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("GET /api/billing/payment-methods failed", { error });
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}
