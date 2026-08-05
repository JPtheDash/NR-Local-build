import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { fetchAuthorArticlesPage } from "@/lib/content-list/author-articles";
import { parseContentListSearchParams } from "@/lib/content-list/request-schema";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

const authorIdSchema = z.string().min(1).max(200);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ authorId: string }> },
) {
  const { t } = await getT("content-listing", { lng: "en" });

  const { authorId: rawAuthorId } = await params;
  const authorId = authorIdSchema.safeParse(rawAuthorId);
  const parsed = parseContentListSearchParams(request.nextUrl.searchParams);
  if (!authorId.success || !parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      ...(parsed.success ? {} : { issues: z.treeifyError(parsed.error) }),
    });
  }

  const { query, page, hitsPerPage } = parsed.data;
  return NextResponse.json(
    await fetchAuthorArticlesPage({
      authorId: authorId.data,
      query,
      page,
      hitsPerPage,
    }),
  );
}
