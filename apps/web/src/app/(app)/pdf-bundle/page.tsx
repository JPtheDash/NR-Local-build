import { auth } from "@clerk/nextjs/server";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { PdfBundlePageContent } from "@/components/PdfBundlePage/PdfBundlePageContent";
import { PDF_BUNDLE_ARTICLE_COUNT } from "@/lib/pdf-bundle/constants";
import { fetchPdfBundlePreview } from "@/lib/recombee/pdf-bundle-articles";
import { getEnabledScenario } from "@/lib/recombee/scenario";
import { getPdfBundleFlag } from "@/sanity/get-pdf-bundle-flag";
import { getRequestFetchOptions } from "@/sanity/live";
import type { RequestFetchOptions } from "@/sanity/live";

export default function PdfBundlePage() {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <Suspense fallback={null}>
          <PdfBundlePageInner />
        </Suspense>
      </main>
    </>
  );
}

async function PdfBundlePageInner() {
  const { userId } = await auth();
  if (userId == null) {
    const queryParams = new URLSearchParams({ redirect_url: "/pdf-bundle" });
    redirect(`/sign-in?${queryParams.toString()}`);
  }

  const { isEnabled: isDraftMode } = await draftMode();
  const fetchOptions: RequestFetchOptions = isDraftMode
    ? await getRequestFetchOptions()
    : { perspective: "published", stega: false };

  const flag = await getPdfBundleFlag(fetchOptions);
  const scenario = getEnabledScenario(flag);
  if (scenario == null) {
    notFound();
  }
  if (scenario.type !== "items-to-user") {
    // The bundle preview has no context item or search query, so only an
    // items-to-user scenario can serve it.
    // eslint-disable-next-line no-console
    console.error(
      "PDF bundle recommendations require an items-to-user scenario.",
      scenario,
    );
    notFound();
  }

  const preview = await fetchPdfBundlePreview({
    userId,
    scenario: scenario.id,
    count: PDF_BUNDLE_ARTICLE_COUNT,
  });

  const articles = preview?.articles ?? [];

  return (
    <PdfBundlePageContent articles={articles} recommId={preview?.recommId} />
  );
}
