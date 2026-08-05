import type { NextRequest, NextResponse } from "next/server";

import { apiError } from "@/lib/api/error";
import { isAppleNewsConfigured } from "@/lib/apple-news/config";
import { requireStudioUser } from "@/lib/apple-news/studio-user-auth";

export async function guardAppleNewsRoute(
  request: NextRequest,
): Promise<NextResponse | undefined> {
  const user = await requireStudioUser(request);
  if (user === undefined) {
    return apiError(
      "UNAUTHORIZED",
      "A valid Sanity user token is required.",
      401,
    );
  }
  if (!isAppleNewsConfigured()) {
    return apiError(
      "NOT_CONFIGURED",
      "Apple News publishing is not configured on this server.",
      503,
    );
  }
  return undefined;
}
