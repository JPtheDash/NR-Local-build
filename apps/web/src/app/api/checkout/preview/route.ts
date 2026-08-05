import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { CHECKOUT_SESSION_HEADER } from "@/lib/checkout-session";
import {
  checkoutPreviewRequestSchema,
  previewCheckoutSession,
} from "@/lib/checkout/preview";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function POST(request: NextRequest) {
  const { t } = await getT("checkout", { lng: "en" });
  const body: unknown = await request.json().catch(() => null);
  const parsed = checkoutPreviewRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationFailed"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { userId } = await auth();
  const sessionToken = request.headers.get(CHECKOUT_SESSION_HEADER);
  const result = await previewCheckoutSession(
    parsed.data,
    userId,
    sessionToken,
  );

  if (!result.ok) {
    if (result.code === "SESSION_INVALID") {
      return apiError("SESSION_INVALID", result.message, 401);
    }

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

  return NextResponse.json(result.pricing);
}
