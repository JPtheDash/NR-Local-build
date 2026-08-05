"use client";

import { useT } from "next-i18next/client";

import { cn } from "@/lib/cn";

type ArticleHeroCaptionProps = Readonly<{
  caption?: string;
  credit?: string;
  className?: string;
}>;

export const ArticleHeroCaption = ({
  caption,
  credit,
  className,
}: ArticleHeroCaptionProps) => {
  const { t } = useT("article");

  if (!caption && !credit) {
    return null;
  }

  return (
    <div
      data-testid="article-hero-caption"
      className={cn("flex w-full flex-col gap-2", className)}
    >
      <p className="label-sm-regular uppercase">{t("photoLabel")}</p>
      {caption && <p className="body-xs-regular-italic">{caption}</p>}
    </div>
  );
};
