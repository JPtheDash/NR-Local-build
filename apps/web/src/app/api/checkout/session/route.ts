import { auth } from "@clerk/nextjs/server";
import { getT } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import {
  checkoutSessionRequestSchema,
  createCheckoutSession,
} from "@/lib/checkout/create-session";

export async function POST(request: NextRequest) {
  const { t } = await getT("checkout", { lng: "en" });
  const body: unknown = await request.json().catch(() => null);
  const parsed = checkoutSessionRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationFailed"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { userId } = await auth();
  const result = await createCheckoutSession(parsed.data, userId);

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

    if (result.code === "FORBIDDEN") {
      return apiError("FORBIDDEN", result.message, 403);
    }

    return apiError("INTERNAL", result.message, 500);
  }

  return NextResponse.json({
    ...result.pricing,
    sessionToken: result.sessionToken,
  });
}
