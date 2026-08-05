import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse, after } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { env } from "@/env";
import { apiError } from "@/lib/api/error";
import {
  PUBLIC_EMAIL_ADDRESS_RATE_LIMIT_ID,
  PUBLIC_EMAIL_IP_RATE_LIMIT_ID,
  isRateLimited,
} from "@/lib/api/rate-limit";
import { ANONYMOUS_ID_COOKIE } from "@/lib/auth/anonymous-id";
import { dbStore, normalizeEmail } from "@/lib/db/store";
import { drainBudgetMs, drainOutbox } from "@/lib/follows/drain-outbox";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export const maxDuration = 60;

const captureRequestSchema = z.object({
  email: z.email(),
  newsletterId: z.string().min(1),
});

/**
 * Anonymous email capture (the NewsletterForm flow). Subscribe-only — there
 * is no unauthenticated unsubscribe. Ships without double opt-in (defaulted
 * decision, plan §16.1).
 */
export async function POST(request: NextRequest) {
  const { t } = await getT("follows", { lng: "en" });

  const body: unknown = await request.json().catch(() => null);
  const parsed = captureRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  if (env.DATABASE_URL == null) {
    return apiError("INTERNAL", t("errors.notConfigured"), 503);
  }

  const email = normalizeEmail(parsed.data.email);
  const [ipLimited, emailLimited] = await Promise.all([
    isRateLimited(PUBLIC_EMAIL_IP_RATE_LIMIT_ID, { request }),
    isRateLimited(PUBLIC_EMAIL_ADDRESS_RATE_LIMIT_ID, {
      request,
      rateLimitKey: email,
    }),
  ]);
  if (ipLimited || emailLimited) {
    return apiError("RATE_LIMITED", t("errors.rateLimited"), 429);
  }

  // The subscribing browser's identity is captured on the row so the
  // recommendation systems get the signal for anonymous subscribers too.
  const anonymousId = request.cookies.get(ANONYMOUS_ID_COOKIE)?.value ?? null;
  await dbStore.newsletterSubscriptions.set({
    email,
    newsletterId: parsed.data.newsletterId,
    subscribed: true,
    userId: null,
    anonymousId,
  });
  after(() => drainOutbox(drainBudgetMs(maxDuration)));

  return NextResponse.json({ subscribed: true });
}
