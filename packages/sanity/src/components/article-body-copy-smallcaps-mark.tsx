import type { PropsWithChildren } from "react";

export const articleBodyCopySmallCapsMarkValue = "smallcaps" as const;

export function ArticleBodyCopySmallCapsMark({ children }: PropsWithChildren) {
  return <span data-nr-article-body-smallcaps-mark>{children}</span>;
}
