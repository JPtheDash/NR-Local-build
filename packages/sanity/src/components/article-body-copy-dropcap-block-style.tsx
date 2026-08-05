import type { PropsWithChildren } from "react";

export const articleBodyCopyDropCapStyleValue = "dropcap" as const;

export function ArticleBodyCopyDropCapBlockStyle({
  children,
}: PropsWithChildren) {
  return <span data-nr-article-body-dropcap-paragraph>{children}</span>;
}
