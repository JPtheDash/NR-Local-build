import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { apiError } from "@/lib/api/error";
import { prepareAppleNewsExport } from "@/lib/apple-news/publish-article";
import { guardAppleNewsRoute } from "@/lib/apple-news/route-guard";

const ERROR_STATUS = new Map<string, number>([
  ["NOT_CONFIGURED", 503],
  ["NOT_PUBLISHED", 409],
]);

export async function GET(request: NextRequest) {
  const denied = await guardAppleNewsRoute(request);
  if (denied !== undefined) {
    return denied;
  }
  const documentId = request.nextUrl.searchParams.get("documentId");
  if (documentId === null || documentId === "") {
    return apiError("VALIDATION_ERROR", "documentId is required.", 400);
  }
  const prepared = await prepareAppleNewsExport(documentId);
  if (!prepared.ok) {
    return apiError(
      prepared.code,
      prepared.message,
      ERROR_STATUS.get(prepared.code) ?? 500,
    );
  }
  return NextResponse.json({
    document: prepared.document,
    bundles: prepared.bundles,
  });
}
