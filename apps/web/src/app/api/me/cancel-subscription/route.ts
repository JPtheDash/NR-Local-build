import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import {
  cancelSubscription,
  getCancelSubscriptionRetentionOffers,
} from "@/lib/account/cancel-subscription";
import { apiError } from "@/lib/api/error";
import i18nConfig from "@/lib/i18n/config";
import { isRecurlyConfigured } from "@/lib/recurly/client";

initServerI18next(i18nConfig);

/** The cancel survey reason is accepted but not yet stored anywhere. */
const cancelSubscriptionRequestSchema = z.object({
  subscriptionId: z.string().min(1),
  reason: z.string().min(1).optional(),
});

export async function GET() {
  const { t } = await getT("cancel-subscription", { lng: "en" });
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
    const retentionOffers = await getCancelSubscriptionRetentionOffers(userId);
    if (retentionOffers == null) {
      return apiError("NOT_FOUND", t("errors.noSubscription"), 404);
    }

    return NextResponse.json(
      { retentionOffers },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("GET /api/me/cancel-subscription failed", { error });
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}

export async function POST(request: NextRequest) {
  const { t } = await getT("cancel-subscription", { lng: "en" });

  const body: unknown = await request.json().catch(() => null);
  const parsed = cancelSubscriptionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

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

  const result = await cancelSubscription(userId, parsed.data.subscriptionId);
  if (!result.ok) {
    return apiError(
      result.code,
      result.message,
      result.httpStatus,
      result.details,
    );
  }

  return NextResponse.json(result.summary, {
    headers: { "Cache-Control": "no-store" },
  });
}
