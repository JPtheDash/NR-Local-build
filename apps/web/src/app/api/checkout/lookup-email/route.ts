import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import {
  PUBLIC_EMAIL_ADDRESS_RATE_LIMIT_ID,
  PUBLIC_EMAIL_IP_RATE_LIMIT_ID,
  isRateLimited,
} from "@/lib/api/rate-limit";
import { lookupEmailExists } from "@/lib/checkout/lookup-email";
import i18nConfig from "@/lib/i18n/config";

const lookupEmailRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .pipe(z.email()),
});

initServerI18next(i18nConfig);

export async function POST(request: NextRequest) {
  const { t } = await getT("checkout", { lng: "en" });
  const body: unknown = await request.json().catch(() => null);
  const parsed = lookupEmailRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationFailed"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  // This route answers "does an account exist for this address" — the
  // account-enumeration oracle on our own domain.
  const { email } = parsed.data;
  const [ipLimited, emailLimited] = await Promise.all([
    isRateLimited(PUBLIC_EMAIL_IP_RATE_LIMIT_ID, { request }),
    isRateLimited(PUBLIC_EMAIL_ADDRESS_RATE_LIMIT_ID, {
      request,
      rateLimitKey: email,
    }),
  ]);
  if (ipLimited || emailLimited) {
    return apiError("RATE_LIMITED", t("errors.rateLimitExceeded"), 429);
  }

  try {
    const exists = await lookupEmailExists(email);
    return NextResponse.json({ exists });
  } catch {
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}
