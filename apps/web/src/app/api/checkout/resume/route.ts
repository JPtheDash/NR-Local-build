import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";

import { apiError } from "@/lib/api/error";
import { clearCheckoutResume } from "@/lib/checkout/resume";
import { resumeCheckoutSession } from "@/lib/checkout/resume-session";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function POST() {
  const { t: paymentT } = await getT("payment", { lng: "en" });
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", paymentT("errors.unauthenticated"), 401);
  }

  const result = await resumeCheckoutSession(userId);

  if (!result.ok) {
    if (result.code === "NOT_CONFIGURED") {
      return NextResponse.json({ message: result.message }, { status: 503 });
    }

    if (result.code === "NOT_FOUND") {
      return apiError("NOT_FOUND", result.message, 404);
    }

    if (result.code === "VALIDATION_ERROR") {
      return apiError("VALIDATION_ERROR", result.message, 400, result.details);
    }

    return apiError("INTERNAL", result.message, 500);
  }

  return NextResponse.json({
    ...result.pricing,
    sessionToken: result.sessionToken,
  });
}

export async function DELETE() {
  const { t } = await getT("payment", { lng: "en" });
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  try {
    await clearCheckoutResume(userId);
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("DELETE /api/checkout/resume failed", { error, userId });
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}
