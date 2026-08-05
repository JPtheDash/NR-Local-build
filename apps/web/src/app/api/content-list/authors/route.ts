import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { parseContentListSearchParams } from "@/lib/content-list/request-schema";
import { fetchAuthorHubPage } from "@/lib/content-list/author-hub";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

// The author directory is always alphabetical, so the shared request schema's
// `sort` is accepted but ignored.
export async function GET(request: NextRequest) {
  const { t } = await getT("content-listing", { lng: "en" });

  const parsed = parseContentListSearchParams(request.nextUrl.searchParams);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { query, page, hitsPerPage } = parsed.data;
  return NextResponse.json(
    await fetchAuthorHubPage({ query, page, hitsPerPage }),
  );
}
