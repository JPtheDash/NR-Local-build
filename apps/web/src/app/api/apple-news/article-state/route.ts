import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { apiError } from "@/lib/api/error";
import type { AppleNewsStoredIdQueryResult } from "@/lib/apple-news/article-query";
import { getDraftId, getPublishedId } from "@sanity/client/csm";

import { APPLE_NEWS_STORED_ID_QUERY } from "@/lib/apple-news/article-query";
import { getAppleNewsClient } from "@/lib/apple-news/config";
import { AppleNewsApiError, isNotFoundArticle } from "@/lib/apple-news/errors";
import { guardAppleNewsRoute } from "@/lib/apple-news/route-guard";
import { getAppleNewsReadClient } from "@/lib/apple-news/sanity-server-client";

const isGoneFromAppleNews = (error: unknown): boolean =>
  isNotFoundArticle(error) ||
  (error instanceof AppleNewsApiError && error.status === 404);

export async function GET(request: NextRequest) {
  const denied = await guardAppleNewsRoute(request);
  if (denied !== undefined) {
    return denied;
  }
  const documentId = request.nextUrl.searchParams.get("documentId");
  if (documentId === null || documentId === "") {
    return apiError("VALIDATION_ERROR", "documentId is required.", 400);
  }
  const publishedId = getPublishedId(documentId);
  const stored =
    await getAppleNewsReadClient().fetch<AppleNewsStoredIdQueryResult>(
      APPLE_NEWS_STORED_ID_QUERY,
      {
        id: publishedId,
        draftId: getDraftId(publishedId),
      },
    );
  const articleId = stored.published ?? stored.draft;
  if (articleId === "" || articleId == null) {
    return NextResponse.json({ publishState: "NOT_PUBLISHED" });
  }
  try {
    const response = await getAppleNewsClient().getArticle(articleId);
    return NextResponse.json({
      publishState: response.data.state ?? "PROCESSING",
    });
  } catch (error) {
    if (isGoneFromAppleNews(error)) {
      return NextResponse.json({ publishState: "NOT_FOUND" });
    }
    return apiError(
      "STATE_FAILED",
      error instanceof Error ? error.message : "Failed to read article state.",
      502,
    );
  }
}
