import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import i18nConfig from "@/lib/i18n/config";
import {
  resendWelcomeEmail,
  welcomeResendRequestSchema,
} from "@/lib/welcome/resend";

initServerI18next(i18nConfig);

export async function POST(request: NextRequest) {
  const { t } = await getT("welcome", { lng: "en" });
  const body: unknown = await request.json().catch(() => null);
  const parsed = welcomeResendRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("genericError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const result = await resendWelcomeEmail(parsed.data);
  if (!result.ok) {
    return apiError(
      result.code,
      result.message,
      result.httpStatus,
      result.details,
    );
  }

  return NextResponse.json({ ok: true });
}
