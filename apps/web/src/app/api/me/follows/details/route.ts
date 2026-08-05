import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";

import { env } from "@/env";
import { apiError } from "@/lib/api/error";
import {
  hydrateAuthorEntities,
  hydrateTagEntities,
  hydrateTopicEntities,
} from "@/lib/follows/hydrate-follow-entities";
import { getFollowState } from "@/lib/follows/state";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

/**
 * The signed-in user's follows resolved to display data (names, avatars) for
 * the Manage Following UI. Always fresh — the pills mirror optimistic follow
 * state client-side, so a cached copy would only fight it.
 */
export async function GET() {
  const { t } = await getT("follows", { lng: "en" });

  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  if (env.DATABASE_URL == null) {
    return apiError("INTERNAL", t("errors.notConfigured"), 503);
  }

  const state = await getFollowState(userId);
  const [topics, authors, tags] = await Promise.all([
    hydrateTopicEntities(state.topics),
    hydrateAuthorEntities(state.authors),
    hydrateTagEntities(state.tags),
  ]);

  return NextResponse.json(
    { topics, authors, tags },
    { headers: { "Cache-Control": "no-store" } },
  );
}
