import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";

import { getAccountInvoicePdf } from "@/lib/billing/invoices";
import { apiError } from "@/lib/api/error";
import { getRecurlyAccountId } from "@/lib/identity";
import i18nConfig from "@/lib/i18n/config";
import { isRecurlyConfigured } from "@/lib/recurly/client";

initServerI18next(i18nConfig);

function pdfResponse(pdf: Uint8Array, invoiceId: string) {
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${invoiceId}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function GET(
  _request: Request,
  context: RouteContext<"/api/me/invoices/[invoiceId]/pdf">,
) {
  const { t } = await getT("manage-subscription", { lng: "en" });
  const { invoiceId } = await context.params;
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

  try {
    const accountId = await getRecurlyAccountId(userId);
    if (accountId == null) {
      return apiError("NOT_FOUND", t("errors.invoiceNotFound"), 404);
    }

    const pdf = await getAccountInvoicePdf(accountId, invoiceId);
    if (pdf == null) {
      return apiError("NOT_FOUND", t("errors.invoiceNotFound"), 404);
    }

    return pdfResponse(pdf, invoiceId);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("GET /api/me/invoices/[invoiceId]/pdf failed", {
      invoiceId,
      error,
    });
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}
