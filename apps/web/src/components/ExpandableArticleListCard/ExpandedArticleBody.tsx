import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

import { ArticleBody } from "@/components/ArticleBody/ArticleBody";
import {
  TEASER_PARAGRAPH_COUNT,
  truncateToParagraphs,
} from "@/components/ArticleBody/truncate-to-paragraphs";
import { PaywallFade } from "@/components/ArticlePage/PaywallFade";
import { PaywallIndicator } from "@/components/ArticlePage/PaywallIndicator";
import type { ArticleExpandedBody } from "@/sanity/get-article-expanded-body";

type ExpandedArticleBodyProps = Readonly<{
  article: ArticleExpandedBody;
  locked: boolean;
}>;

/**
 * The server-rendered payload behind a story row's Expand control. The locked
 * branch truncates before rendering, so a gated body never serializes into
 * the action response for an unentitled viewer.
 */
export const ExpandedArticleBody = ({
  article,
  locked,
}: ExpandedArticleBodyProps) => {
  if (!article.bodyCopy) {
    return null;
  }

  if (locked) {
    return (
      <div>
        <ArticleBody
          layout="standard"
          locked
          value={truncateToParagraphs(article.bodyCopy, TEASER_PARAGRAPH_COUNT)}
        />
        <div className="relative">
          <PaywallFade />
          <div className="relative z-10">
            <PaywallIndicator
              accessLevel={article.accessLevel}
              articlePath={buildArticlePath({
                articleType: article.articleType,
                slug: article.slug ?? "",
                sectionSlug: article.section?.slug,
                podcastSeriesSlug: article.podcastSeries?.slug,
              })}
            />
          </div>
        </div>
      </div>
    );
  }

  return <ArticleBody layout="standard" value={article.bodyCopy} />;
};

ExpandedArticleBody.displayName = "ExpandedArticleBody";
