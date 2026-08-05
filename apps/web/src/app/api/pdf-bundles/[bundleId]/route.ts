import { auth } from "@clerk/nextjs/server";
import { getT, initServerI18next } from "next-i18next/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { apiError } from "@/lib/api/error";
import { getAppUrl } from "@/lib/app-url";
import i18nConfig from "@/lib/i18n/config";
import { fetchBundleArticles } from "@/lib/pdf-bundle/bundle-articles";
import { dbStore } from "@/lib/db/store";
import { renderBundlePdf } from "@/lib/pdf-bundle/render/render-bundle-pdf";

initServerI18next(i18nConfig);

// Rendering ten articles plus spliced embed PDFs can exceed the default
// function budget.
export const maxDuration = 120;

function pdfResponse(pdf: Buffer, bundleId: string) {
  const body = new Uint8Array(pdf);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="article-bundle-${bundleId}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function GET(
  request: NextRequest,
  context: RouteContext<"/api/pdf-bundles/[bundleId]">,
) {
  const { t } = await getT("payment", { lng: "en" });
  const { bundleId } = await context.params;
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated) {
    return apiError("UNAUTHENTICATED", t("errors.unauthenticated"), 401);
  }

  const bundle = await dbStore.pdfBundles.get(bundleId);
  // 404 for foreign bundles too, so the route never confirms someone else's
  // bundle id exists.
  if (bundle?.clerkUserId !== userId) {
    return apiError("NOT_FOUND", t("errors.notFound"), 404);
  }

  const stored = await dbStore.pdfBundles
    .readPdf(bundleId)
    .catch((error: unknown) => {
      // A read failure just means regenerating below.
      // eslint-disable-next-line no-console
      console.error("Stored bundle pdf read failed", { bundleId, error });
      return null;
    });
  if (stored != null) {
    return pdfResponse(stored, bundleId);
  }

  try {
    const articles = await fetchBundleArticles(bundle.articleIds);
    if (articles.length === 0) {
      return apiError("NOT_FOUND", t("errors.notFound"), 404);
    }

    const pdf = await renderBundlePdf({
      articles,
      siteUrl: getAppUrl(),
      generatedAt: new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
      }).format(new Date()),
    });

    // Best-effort: a failed write just means the next download regenerates.
    await dbStore.pdfBundles.writePdf(bundleId, pdf).catch((error: unknown) => {
      // eslint-disable-next-line no-console
      console.error("Stored bundle pdf write failed", { bundleId, error });
    });

    return pdfResponse(pdf, bundleId);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Bundle pdf generation failed", { bundleId, error });
    return apiError("INTERNAL", t("errors.internal"), 500);
  }
}
