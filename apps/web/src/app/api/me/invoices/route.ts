import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { apiError } from "@/lib/api/error";
import {
  invoiceHistoryRequestSchema,
  listAccountInvoiceHistoryPage,
} from "@/lib/billing/invoices";
import type { InvoiceHistoryPage } from "@/lib/billing/invoices";
import { getRecurlyAccountId } from "@/lib/identity";
import i18nConfig from "@/lib/i18n/config";
import { isRecurlyConfigured } from "@/lib/recurly/client";

initServerI18next(i18nConfig);

function emptyInvoiceHistoryPage(
  page: number,
  pageSize: number,
): InvoiceHistoryPage {
  return { invoices: [], page, pageSize, totalCount: 0, hasMore: false };
}

export async function GET(request: NextRequest) {
  const { t } = await getT("manage-subscription", { lng: "en" });

  const parsed = invoiceHistoryRequestSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", t("errors.validationError"), 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || userId == null) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  if (!isRecurlyConfigured()) {
    return NextResponse.json(
      { message: t("errors.notConfigured") },
      { status: 503 },
    );
  }

  const { page, pageSize } = parsed.data;

  try {
    const accountId = await getRecurlyAccountId(userId);
    const result =
      accountId == null
        ? emptyInvoiceHistoryPage(page, pageSize)
        : await listAccountInvoiceHistoryPage(accountId, { page, pageSize });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("GET /api/me/invoices failed", { error });
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}
