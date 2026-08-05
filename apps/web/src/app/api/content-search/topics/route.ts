import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { hydrateSearchTopics } from "@/lib/content-search/hydrate-search-topics";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

const MAX_IDS = 50;

const searchTopicsQuerySchema = z.object({
  ids: z.string().min(1).max(2000),
});

/**
 * Public lookup from Algolia `topicIds` facet values back to display data
 * (title, page link) for the search results page's recommended topics list.
 */
export async function GET(request: NextRequest) {
  const { t } = await getT("content-listing", { lng: "en" });

  const parsed = searchTopicsQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const ids = [
    ...new Set(
      parsed.data.ids
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  ].slice(0, MAX_IDS);

  const topics = await hydrateSearchTopics(ids);
  return NextResponse.json(
    { topics },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
