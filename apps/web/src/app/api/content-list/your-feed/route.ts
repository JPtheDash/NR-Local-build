import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { parseContentListSearchParams } from "@/lib/content-list/request-schema";
import { fetchYourFeedPage } from "@/lib/content-list/your-feed-articles";
import { getRecombeeUserId } from "@/lib/recombee/recombee-user-id";
import i18nConfig from "@/lib/i18n/config";
import { getPublishedFeedPageSettings } from "@/sanity/get-feed-page-settings";
import { getGlobalSettings } from "@/sanity/get-global-settings";

initServerI18next(i18nConfig);

export async function GET(request: NextRequest) {
  const { t } = await getT("content-listing", { lng: "en" });

  const parsed = parseContentListSearchParams(request.nextUrl.searchParams);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  // Clerk id when signed in, else the first-party anonymous cookie — both are
  // valid Recombee user ids, so signed-out visitors still get a feed.
  const [userId, feedSettings, globalSettings] = await Promise.all([
    getRecombeeUserId(),
    getPublishedFeedPageSettings(),
    getGlobalSettings({ perspective: "published", stega: false }),
  ]);

  return NextResponse.json(
    await fetchYourFeedPage({
      userId,
      feedRecommendationsFlag: feedSettings?.userFeedFlag ?? null,
      feedSearchFlag: globalSettings?.userFeedSearchFlag ?? null,
      ...parsed.data,
    }),
    // The feed is personalized and intentionally fresh on every load.
    { headers: { "Cache-Control": "no-store" } },
  );
}
