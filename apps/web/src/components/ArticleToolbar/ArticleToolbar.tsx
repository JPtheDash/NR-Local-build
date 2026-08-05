import { UtilityNav } from "@/components/ArticleToolbar/UtilityNav";
import { cn } from "@/lib/cn";
import { getT } from "next-i18next/server";

type ArticleToolbarProps = Readonly<{
  articleId: string;
  title: string;
  url: string | null;
  articlePath?: string;
  pdfDownloadUrl: string | null;
  pdfDownloadFileName: string | null;
  className?: string;
}>;

export const ArticleToolbar = async ({
  articleId,
  title,
  url,
  articlePath,
  pdfDownloadUrl,
  pdfDownloadFileName,
  className,
}: ArticleToolbarProps) => {
  const { t } = await getT("article", { lng: "en" });

  return (
    <div
      data-testid="article-toolbar"
      role="toolbar"
      aria-label={t("articleToolbarLabel")}
      data-article-id={articleId}
      className={cn(className)}
    >
      <UtilityNav
        articleId={articleId}
        title={title}
        url={url}
        articlePath={articlePath}
        pdfDownloadUrl={pdfDownloadUrl}
        pdfDownloadFileName={pdfDownloadFileName}
      />
    </div>
  );
};
