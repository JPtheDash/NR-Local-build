import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { hydrateSearchAuthors } from "@/lib/content-search/hydrate-search-authors";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

const MAX_IDS = 50;

const searchAuthorsQuerySchema = z.object({
  ids: z.string().min(1).max(2000),
});

/**
 * Public lookup from Algolia `authorIds` facet values back to display data
 * (name, avatar, bio link) for the search results page's author filter and
 * carousel.
 */
export async function GET(request: NextRequest) {
  const { t } = await getT("content-listing", { lng: "en" });

  const parsed = searchAuthorsQuerySchema.safeParse(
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

  const authors = await hydrateSearchAuthors(ids);
  return NextResponse.json(
    { authors },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
