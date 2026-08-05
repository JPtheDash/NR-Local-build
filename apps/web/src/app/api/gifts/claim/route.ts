import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { claimGift, giftClaimRequestSchema } from "@/lib/gifts/claim";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function POST(request: NextRequest) {
  const { t: paymentT } = await getT("payment", { lng: "en" });
  const { t } = await getT("checkout", { lng: "en" });
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", paymentT("errors.unauthenticated"), 401);
  }

  const body: unknown = await request.json().catch(() => ({}));
  const parsed = giftClaimRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationFailed"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const result = await claimGift(userId);

  if (!result.ok) {
    if (result.code === "NOT_CONFIGURED") {
      return NextResponse.json({ message: result.message }, { status: 503 });
    }

    return apiError(
      result.code,
      result.message,
      result.httpStatus,
      result.details,
    );
  }

  return NextResponse.json(result.response);
}
