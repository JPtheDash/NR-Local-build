"use client";

import { useT } from "next-i18next/client";

import { TableOfContents } from "@/components/ui/table-of-contents/table-of-contents";
import type { TableOfContentsLink } from "@/components/ui/table-of-contents/table-of-contents-types";
import { cn } from "@/lib/cn";

export type ArticleTableOfContentsProps = Readonly<{
  items: readonly TableOfContentsLink[];
  linked?: boolean;
  className?: string;
}>;

// Takes derived links, never the article: props crossing this client boundary
// are serialized into the page's RSC payload and readable in view-source.
export const ArticleTableOfContents = ({
  items,
  linked = true,
  className,
}: ArticleTableOfContentsProps) => {
  const { t } = useT("article");

  return (
    <TableOfContents
      ariaLabel={t("tableOfContentsHeading")}
      className={cn(className)}
      heading={t("tableOfContentsHeading")}
      items={items}
      linked={linked}
    />
  );
};
