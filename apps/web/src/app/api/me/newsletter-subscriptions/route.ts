import { auth, clerkClient } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse, after } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { env } from "@/env";
import { apiError } from "@/lib/api/error";
import { ANONYMOUS_ID_COOKIE } from "@/lib/auth/anonymous-id";
import { dbStore, normalizeEmail } from "@/lib/db/store";
import { drainBudgetMs, drainOutbox } from "@/lib/follows/drain-outbox";
import { getFollowState, invalidateFollowState } from "@/lib/follows/state";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export const maxDuration = 60;

// Single id (existing callers) or ids array (multi-newsletter packages).
const subscriptionRequestSchema = z
  .union([
    z.object({
      newsletterIds: z.array(z.string().min(1)).min(1),
      subscribed: z.boolean(),
    }),
    z.object({
      newsletterId: z.string().min(1),
      subscribed: z.boolean(),
    }),
  ])
  .transform((data) => ({
    newsletterIds: [
      ...new Set(
        "newsletterIds" in data ? data.newsletterIds : [data.newsletterId],
      ),
    ],
    subscribed: data.subscribed,
  }));

export async function POST(request: NextRequest) {
  const { t } = await getT("follows", { lng: "en" });

  const body: unknown = await request.json().catch(() => null);
  const parsed = subscriptionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  if (env.DATABASE_URL == null) {
    return apiError("INTERNAL", t("errors.notConfigured"), 503);
  }

  // Subscriptions belong to the email address: signed-in users act on their
  // Clerk primary email, and the row keeps the account link.
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const primaryEmail = user.primaryEmailAddress?.emailAddress;
  if (primaryEmail == null) {
    return apiError("VALIDATION_ERROR", t("errors.noPrimaryEmail"), 400);
  }

  const anonymousId = request.cookies.get(ANONYMOUS_ID_COOKIE)?.value ?? null;
  const email = normalizeEmail(primaryEmail);
  const { newsletterIds, subscribed } = parsed.data;

  // This is intentionally synchronous to avoid race conditions with concurrent database
  // writes and updates to the context.
  for (const newsletterId of newsletterIds) {
    await dbStore.newsletterSubscriptions.set({
      email,
      newsletterId,
      subscribed,
      userId,
      anonymousId,
    });
  }
  await invalidateFollowState(userId);
  after(() => drainOutbox(drainBudgetMs(maxDuration)));

  const state = await getFollowState(userId);
  return NextResponse.json(state);
}
