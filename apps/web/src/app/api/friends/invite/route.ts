import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import { friendInviteRequestSchema, inviteFriends } from "@/lib/friends/invite";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function POST(request: NextRequest) {
  const { t } = await getT("invite-friends", { lng: "en" });
  const body: unknown = await request.json().catch(() => null);
  const parsed = friendInviteRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationFailed"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  const result = await inviteFriends(parsed.data, userId);

  if (!result.ok) {
    if (result.code === "NOT_CONFIGURED") {
      return NextResponse.json({ message: result.message }, { status: 503 });
    }

    return apiError(
      result.code,
      result.message,
      result.httpStatus,
      result.details,
    );
  }

  return NextResponse.json(result.response);
}
