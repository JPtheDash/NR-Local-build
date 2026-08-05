import { getT } from "next-i18next/server";

import { PdfBundlePageContentDisplay } from "@/components/PdfBundlePage/PdfBundlePageContentDisplay";
import type { PdfBundleArticle } from "@/lib/recombee/pdf-bundle-articles";

export type PdfBundlePageContentProps = Readonly<{
  articles: PdfBundleArticle[];
  recommId?: string;
}>;

export const PdfBundlePageContent = async ({
  articles,
  recommId,
}: PdfBundlePageContentProps) => {
  const { t } = await getT("pdf-bundle", { lng: "en" });

  return (
    <PdfBundlePageContentDisplay
      articles={articles}
      recommId={recommId}
      title={t("title")}
      description={t("description")}
      articleCountLabel={t("articleCount", { count: articles.length })}
      emptyMessage={t("empty")}
    />
  );
};
