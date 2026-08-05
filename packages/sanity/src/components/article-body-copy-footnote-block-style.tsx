import type { PropsWithChildren } from "react";

export const articleBodyCopyFootnoteStyleValue = "footnote" as const;

export function ArticleBodyCopyFootnoteBlockStyle({
  children,
}: PropsWithChildren) {
  return <span data-nr-article-body-footnote-paragraph>{children}</span>;
}
