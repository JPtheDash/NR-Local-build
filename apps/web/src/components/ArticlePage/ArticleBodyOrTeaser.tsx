import { ArticleBody } from "@/components/ArticleBody/ArticleBody";
import {
  TEASER_PARAGRAPH_COUNT,
  truncateToParagraphs,
} from "@/components/ArticleBody/truncate-to-paragraphs";
import type { ArticleLayoutVariant } from "@/lib/articles/article-layout-variant";

import type {
  ArticleTemplateArticle,
  InlineRecirculationCard,
} from "./article-template-data";

type ArticleBodyOrTeaserProps = Readonly<{
  article: ArticleTemplateArticle;
  layout: ArticleLayoutVariant;
  locked: boolean;
  inlineRecirculation: InlineRecirculationCard[];
}>;

// A locked article never renders inline recirculation cards or the inline
// billboard ad, regardless of layout — ArticleBody's `locked` prop skips
// both insertions outright. The paywall gate (banner/indicator) renders
// separately via PaywallGate, as a full-width sibling below the grid row
// this component's output sits in.
export const ArticleBodyOrTeaser = ({
  article,
  layout,
  locked,
  inlineRecirculation,
}: ArticleBodyOrTeaserProps) => {
  if (locked) {
    return (
      article.bodyCopy && (
        <ArticleBody
          value={truncateToParagraphs(article.bodyCopy, TEASER_PARAGRAPH_COUNT)}
          layout={layout}
          locked
        />
      )
    );
  }

  return (
    article.bodyCopy && (
      <ArticleBody
        value={article.bodyCopy}
        layout={layout}
        inlineRecirculation={inlineRecirculation}
      />
    )
  );
};
