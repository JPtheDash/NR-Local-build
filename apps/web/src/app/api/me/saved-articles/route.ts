import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { parseContentListSearchParams } from "@/lib/content-list/request-schema";
import { fetchSavedArticlesPage } from "@/lib/content-list/saved-articles";
import { DatabaseNotConfiguredError } from "@/lib/db/db";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function GET(request: NextRequest) {
  const { t } = await getT("content-listing", { lng: "en" });

  const parsed = parseContentListSearchParams(request.nextUrl.searchParams);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  const { query, page, hitsPerPage } = parsed.data;
  try {
    return NextResponse.json(
      await fetchSavedArticlesPage({ userId, query, page, hitsPerPage }),
      // Per-user data behind a session cookie must never be shared-cached.
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return apiError("INTERNAL", t("errors.notConfigured"), 503);
    }
    throw error;
  }
}
