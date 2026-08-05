import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { parseContentListSearchParams } from "@/lib/content-list/request-schema";
import { fetchTopicArticlesPage } from "@/lib/content-list/topic-articles";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

const topicIdSchema = z.string().min(1).max(200);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ topicId: string }> },
) {
  const { t } = await getT("content-listing", { lng: "en" });

  const { topicId: rawTopicId } = await params;
  const topicId = topicIdSchema.safeParse(rawTopicId);
  const parsed = parseContentListSearchParams(request.nextUrl.searchParams);
  if (!topicId.success || !parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      ...(parsed.success ? {} : { issues: z.treeifyError(parsed.error) }),
    });
  }

  const { query, page, hitsPerPage, sort } = parsed.data;
  return NextResponse.json(
    await fetchTopicArticlesPage({
      topicId: topicId.data,
      sort,
      query,
      page,
      hitsPerPage,
    }),
  );
}
