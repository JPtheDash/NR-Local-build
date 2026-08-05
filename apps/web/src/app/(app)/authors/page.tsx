import { getT, initServerI18next } from "next-i18next/server";

import { AuthorHubPageContent } from "@/components/AuthorHubPage/AuthorHubPageContent";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { ArchiveListingHeader } from "@/components/ListingHeader/ArchiveListingHeader";
import i18nConfig from "@/lib/i18n/config";

import type { Metadata } from "next";

initServerI18next(i18nConfig);

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT("author-hub", { lng: "en" });
  return { title: t("title") };
}

export default async function AuthorsPage() {
  const { t } = await getT("author-hub", { lng: "en" });
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <ArchiveListingHeader title={t("title")} />
        <AuthorHubPageContent />
      </main>
    </>
  );
}
