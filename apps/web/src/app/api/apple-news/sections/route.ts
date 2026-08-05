import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { apiError } from "@/lib/api/error";
import { guardAppleNewsRoute } from "@/lib/apple-news/route-guard";
import { listAppleNewsSections } from "@/lib/apple-news/sections";

export async function GET(request: NextRequest) {
  const denied = await guardAppleNewsRoute(request);
  if (denied !== undefined) {
    return denied;
  }
  try {
    const sections = await listAppleNewsSections();
    return NextResponse.json({ sections });
  } catch (error) {
    return apiError(
      "SECTIONS_FAILED",
      error instanceof Error ? error.message : "Failed to list sections.",
      502,
    );
  }
}
