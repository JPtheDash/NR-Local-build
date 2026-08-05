"use client";

import { useT } from "next-i18next/client";

import { ArticleSaveButton } from "@/components/ArticleSaveButton/ArticleSaveButton";
import { CommentCountLink } from "@/components/ArticleToolbar/CommentCountLink";
import { ToolbarLinkButton } from "@/components/ArticleToolbar/ToolbarLinkButton";
import { Button } from "@/components/Button/Button";
import { DownloadButton } from "@/components/DownloadButton/DownloadButton";
import { GiftArticleDialog } from "@/components/GiftArticleDialog/GiftArticleDialog";
import { DownloadIcon } from "@/components/icons/download";
import { GiftIcon } from "@/components/icons/gift";
import { HeadphonesIcon } from "@/components/icons/headphones";
import { ShareArticle } from "@/components/ShareArticle/ShareArticle";
import { cn } from "@/lib/cn";

export type UtilityNavProps = Readonly<{
  articleId: string;
  title: string;
  url: string | null;
  articlePath?: string;
  pdfDownloadUrl: string | null;
  pdfDownloadFileName: string | null;
  readInAppHref?: string;
  upgradeToListenHref?: string;
  className?: string;
}>;

export const UtilityNav = ({
  articleId,
  title,
  url,
  articlePath,
  pdfDownloadUrl,
  pdfDownloadFileName,
  readInAppHref,
  upgradeToListenHref,
  className,
}: UtilityNavProps) => {
  const { t } = useT("article-toolbar");

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {upgradeToListenHref && (
        <ToolbarLinkButton
          href={upgradeToListenHref}
          icon={<HeadphonesIcon />}
          label={t("upgradeToListen")}
        />
      )}
      <ArticleSaveButton
        articleId={articleId}
        title={title}
        variant="toolbar"
      />
      {articlePath && (
        <GiftArticleDialog
          articleId={articleId}
          articlePath={articlePath}
          title={title}
        >
          <Button
            variant="secondary"
            size="lg"
            className="min-h-(--size-button-height-lg)"
            leftIcon={<GiftIcon />}
          >
            <span className="sr-only">{t("gift")}</span>
          </Button>
        </GiftArticleDialog>
      )}
      {url ? (
        <ShareArticle
          url={url}
          title={title}
          variant="tooltip"
          expandedByDefault
        />
      ) : null}
      {pdfDownloadUrl && (
        <DownloadButton
          href={pdfDownloadUrl}
          fileName={pdfDownloadFileName ?? undefined}
          label={t("pdf")}
          errorMessage={t("errors.pdfDownloadFailed")}
          variant="secondary"
          size="lg"
          icon={<DownloadIcon />}
        />
      )}
      {readInAppHref && (
        <ToolbarLinkButton href={readInAppHref} label={t("readInApp")} />
      )}
      <CommentCountLink articleId={articleId} />
    </div>
  );
};
