import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import {
  getEntitlement,
  getEntitlements,
  parseEntitlementSessionClaims,
} from "@/lib/entitlements";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

const scopeQuerySchema = z.object({
  scope: z.string().min(1),
});

export async function GET(request: NextRequest) {
  const { t: paymentT } = await getT("payment", { lng: "en" });
  const { isAuthenticated, userId, sessionClaims } = await auth();

  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", paymentT("errors.unauthenticated"), 401);
  }

  const claims = parseEntitlementSessionClaims(sessionClaims);
  const rawScope = request.nextUrl.searchParams.get("scope");

  if (rawScope != null) {
    const parsed = scopeQuerySchema.safeParse({ scope: rawScope });

    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        paymentT("errors.validationError"),
        400,
        { issues: z.treeifyError(parsed.error) },
      );
    }

    const result = await getEntitlement(userId, claims, parsed.data.scope);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const result = await getEntitlements(userId, claims);
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
