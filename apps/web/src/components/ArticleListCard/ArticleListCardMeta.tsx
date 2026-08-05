"use client";

import { useT } from "next-i18next/client";

import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Byline } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";

type ArticleListCardMetaProps = Readonly<{
  authors: BylineAuthor[];
  relativeTime?: string;
}>;

export const ArticleListCardMeta = ({
  authors,
  relativeTime,
}: ArticleListCardMetaProps) => {
  const { t } = useT("byline");

  return (
    <div className="flex h-6 items-center gap-3">
      <Byline intro={t("by")} authors={authors} />
      {relativeTime && authors.length > 0 ? (
        <Separator orientation="vertical" className="h-4" />
      ) : null}
      {relativeTime ? (
        <span className="label-sm-regular">{relativeTime}</span>
      ) : null}
    </div>
  );
};
