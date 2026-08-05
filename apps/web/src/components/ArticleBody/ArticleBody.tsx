import { PortableText } from "@portabletext/react";
import type { ARTICLE_QUERY_RESULT } from "@nr/sanity/types";

import type { InlineRecirculationCard } from "@/components/ArticlePage/article-template-data";
import type { ArticleLayoutVariant } from "@/lib/articles/article-layout-variant";
import { cn } from "@/lib/cn";

import { getArticleBodyComponents } from "./article-body-components";
import { insertBillboardAd } from "./insert-billboard-ad";
import { insertInlineRecirculation } from "./insert-inline-recirculation";

export type ArticleBodyValue = NonNullable<
  NonNullable<ARTICLE_QUERY_RESULT>["bodyCopy"]
>;

type ArticleBodyProps = Readonly<{
  value: ArticleBodyValue;
  layout: ArticleLayoutVariant;
  inlineRecirculation?: InlineRecirculationCard[];
  // A paywalled teaser: renders `value` as-is, with no inline recirculation
  // cards or billboard ad injected, regardless of layout or paragraph count.
  locked?: boolean;
  className?: string;
}>;

const NO_INLINE_RECIRCULATION: InlineRecirculationCard[] = [];

export const ArticleBody = ({
  value,
  layout,
  inlineRecirculation = NO_INLINE_RECIRCULATION,
  locked = false,
  className,
}: ArticleBodyProps) => {
  const withInlineRecirculation = locked
    ? value
    : insertInlineRecirculation(value, inlineRecirculation);
  const bodyValue =
    !locked && layout === "immersive"
      ? insertBillboardAd(withInlineRecirculation)
      : withInlineRecirculation;

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <PortableText
        value={bodyValue}
        components={getArticleBodyComponents(layout)}
      />
    </div>
  );
};
