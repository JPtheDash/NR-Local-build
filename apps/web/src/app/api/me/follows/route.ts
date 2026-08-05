import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { revalidateTag } from "next/cache";
import { NextResponse, after } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { env } from "@/env";
import { apiError } from "@/lib/api/error";
import { ANONYMOUS_ID_COOKIE } from "@/lib/auth/anonymous-id";
import { dbStore } from "@/lib/db/store";
import { drainBudgetMs, drainOutbox } from "@/lib/follows/drain-outbox";
import { FOLLOW_TARGET_TYPES } from "@/lib/follows/follow-target-types";
import { getFollowState, invalidateFollowState } from "@/lib/follows/state";
import i18nConfig from "@/lib/i18n/config";
import { recommendedFollowsCacheTag } from "@/lib/recombee/recommended-follows-cache";

initServerI18next(i18nConfig);

// The wake-on-write drain budget derives from this ceiling (§ drain budget:
// maxDuration − 15s buffer). Next requires the literal here; keep the two in
// sync through drainBudgetMs(maxDuration) below.
export const maxDuration = 60;

const followRequestSchema = z.object({
  targetType: z.enum(FOLLOW_TARGET_TYPES),
  targetId: z.string().min(1),
  action: z.enum(["follow", "unfollow"]),
});

export async function POST(request: NextRequest) {
  const { t } = await getT("follows", { lng: "en" });

  const body: unknown = await request.json().catch(() => null);
  const parsed = followRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  // Anonymous users may not follow (product decision 2026-07-08); the client
  // prompts sign-in instead.
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  if (env.DATABASE_URL == null) {
    return apiError("INTERNAL", t("errors.notConfigured"), 503);
  }

  const anonymousId = request.cookies.get(ANONYMOUS_ID_COOKIE)?.value ?? null;
  await dbStore.follows.setFollow({
    userId,
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
    active: parsed.data.action === "follow",
    anonymousId,
  });
  await invalidateFollowState(userId);
  // Changed follows can invalidate the feed's recommendation modules, so
  // expire their per-user cache now. updateTag would be the natural fit but
  // only works inside Server Actions; in a route handler, revalidateTag with
  // expire: 0 is the equivalent.
  revalidateTag(recommendedFollowsCacheTag(userId), { expire: 0 });
  after(() => drainOutbox(drainBudgetMs(maxDuration)));

  const state = await getFollowState(userId);
  return NextResponse.json(state);
}
