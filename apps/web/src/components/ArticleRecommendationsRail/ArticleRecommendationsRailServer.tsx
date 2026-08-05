import { Suspense } from "react";

import { ArticleRecommendationsRail } from "@/components/ArticleRecommendationsRail/ArticleRecommendationsRail";
import type { ArticlePageRecommendationsFlag } from "@/lib/recombee/article-page-recommended-articles";
import {
  getArticlePageRecommendationScenario,
  resolveArticlePageRecommendedArticles,
} from "@/lib/recombee/article-page-recommended-articles";
import type { RecombeeScenario } from "@/lib/recombee/scenario";

type ArticleRecommendationsRailServerProps = Readonly<{
  flag: ArticlePageRecommendationsFlag;
  articleId: string;
  className?: string;
}>;

type ArticleRecommendationsRailServerInnerProps = Readonly<{
  scenario: RecombeeScenario;
  articleId: string;
  className?: string;
}>;

async function ArticleRecommendationsRailServerInner({
  scenario,
  articleId,
  className,
}: ArticleRecommendationsRailServerInnerProps) {
  const articles = await resolveArticlePageRecommendedArticles(
    scenario,
    articleId,
  );
  if (articles == null || articles.length === 0) {
    return null;
  }
  return (
    <ArticleRecommendationsRail articles={articles} className={className} />
  );
}

export function ArticleRecommendationsRailServer({
  flag,
  articleId,
  className,
}: ArticleRecommendationsRailServerProps) {
  const scenario = getArticlePageRecommendationScenario(flag);
  if (scenario == null) {
    return null;
  }
  return (
    <Suspense
      fallback={<ArticleRecommendationsRail loading className={className} />}
    >
      <ArticleRecommendationsRailServerInner
        scenario={scenario}
        articleId={articleId}
        className={className}
      />
    </Suspense>
  );
}
