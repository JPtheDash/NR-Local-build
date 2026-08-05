import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse, after } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { env } from "@/env";
import { apiError } from "@/lib/api/error";
import {
  DEVICE_TOKEN_REGISTER_RATE_LIMIT_ID,
  isRateLimited,
} from "@/lib/api/rate-limit";
import { dbStore } from "@/lib/db/store";
import { drainBudgetMs, drainOutbox } from "@/lib/follows/drain-outbox";
import i18nConfig from "@/lib/i18n/config";
import {
  DEVICE_TOKEN_PLATFORMS,
  MAX_DEVICE_TOKEN_LENGTH,
} from "@/lib/push/device-tokens";

initServerI18next(i18nConfig);

// The wake-on-write drain budget derives from this ceiling (drain budget =
// maxDuration − 15s buffer); keep them in sync via drainBudgetMs(maxDuration).
export const maxDuration = 60;

// Registers the device's push token (APNs on iOS, FCM on Android) from the
// national-review-mobile Capacitor shell, keyed to the signed-in account so a
// later fan-out can target a user's devices. The client posts this from its
// PushNotifications "registration" listener; see that repo's
// PushNotificationRegistration.tsx.
const deviceTokenRequestSchema = z.object({
  token: z.string().min(1).max(MAX_DEVICE_TOKEN_LENGTH),
  platform: z.enum(DEVICE_TOKEN_PLATFORMS),
});

export async function POST(request: NextRequest) {
  const { t } = await getT("device-tokens", { lng: "en" });

  const body: unknown = await request.json().catch(() => null);
  const parsed = deviceTokenRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  // A token is only useful attached to an account, so registration requires
  // sign-in; the client only calls this once the shell has an authenticated
  // session.
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  if (env.DATABASE_URL == null) {
    return apiError("INTERNAL", t("errors.notConfigured"), 503);
  }

  // Per-user cap: one account must not be able to churn distinct tokens to grow
  // the table and trigger projection work indefinitely.
  if (
    await isRateLimited(DEVICE_TOKEN_REGISTER_RATE_LIMIT_ID, {
      request,
      rateLimitKey: userId,
    })
  ) {
    return apiError("RATE_LIMITED", t("errors.rateLimited"), 429);
  }

  const { enqueued } = await dbStore.deviceTokens.register({
    token: parsed.data.token,
    platform: parsed.data.platform,
    userId,
  });
  // Wake-on-write, but only when the re-registration actually changed something
  // — the shell re-posts the same token every launch, and an unconditional
  // drain sweep per launch would be wasteful.
  if (enqueued) {
    after(() => drainOutbox(drainBudgetMs(maxDuration)));
  }

  return new NextResponse(null, { status: 204 });
}
