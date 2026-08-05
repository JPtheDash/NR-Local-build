import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { publishArticleToAppleNews } from "@/lib/apple-news/publish-article";
import { guardAppleNewsRoute } from "@/lib/apple-news/route-guard";

const bodySchema = z.object({ documentId: z.string().min(1) });

const ERROR_STATUS = new Map<string, number>([
  ["NOT_CONFIGURED", 503],
  ["NOT_PUBLISHED", 409],
  ["REVISION_CONFLICT", 409],
  ["WRITE_TOKEN_MISSING", 500],
  ["PUBLISH_FAILED", 502],
]);

export async function POST(request: NextRequest) {
  const denied = await guardAppleNewsRoute(request);
  if (denied !== undefined) {
    return denied;
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "documentId is required.", 400);
  }
  const result = await publishArticleToAppleNews(parsed.data.documentId);
  if (!result.ok) {
    return apiError(
      result.code,
      result.message,
      ERROR_STATUS.get(result.code) ?? 500,
    );
  }
  return NextResponse.json({ ok: true, state: result.state });
}
