import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import {
  updateSubscriptionPayment,
  updateSubscriptionPaymentSchema,
} from "@/lib/billing/update-subscription-payment";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/me/subscription/[subscriptionId]/billing-info">,
) {
  const { t } = await getT("manage-subscription", { lng: "en" });
  const body: unknown = await request.json().catch(() => null);
  const parsed = updateSubscriptionPaymentSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  const { subscriptionId } = await context.params;
  const result = await updateSubscriptionPayment(
    userId,
    subscriptionId,
    parsed.data,
  );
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

  return NextResponse.json(result.response, {
    headers: { "Cache-Control": "no-store" },
  });
}
