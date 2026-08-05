import { getT, initServerI18next } from "next-i18next/server";
import { draftMode } from "next/headers";
import { Suspense } from "react";

import { FAQContentPackage } from "@/components/FAQContentPackage/FAQContentPackage";
import { mapFaqContentPackageToProps } from "@/components/FAQContentPackage/map-faq-content-package";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import i18nConfig from "@/lib/i18n/config";
import { getFaqPage } from "@/sanity/get-faq-page";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";

initServerI18next(i18nConfig);

export default async function FrequentlyAskedQuestionsPage() {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        {isDraftMode ? (
          <Suspense fallback={null}>
            <DynamicFaqPage />
          </Suspense>
        ) : (
          <CachedFaqPage perspective="published" stega={false} />
        )}
      </main>
    </>
  );
}

async function DynamicFaqPage() {
  const { perspective, stega } = await getRequestFetchOptions();
  return <CachedFaqPage perspective={perspective} stega={stega} />;
}

async function CachedFaqPage({ perspective, stega }: RequestFetchOptions) {
  const faqPage = await getFaqPage({ perspective, stega });
  const props = faqPage ? mapFaqContentPackageToProps(faqPage) : null;

  if (!props) {
    const { t } = await getT("faq-content-package", { lng: "en" });
    return <p>{t("noActivePage")}</p>;
  }

  return <FAQContentPackage {...props} />;
}
