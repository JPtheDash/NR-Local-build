import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";

import { ArticleViewTracker } from "@/components/AnalyticsProvider/ArticleViewTracker";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import type { RequestFetchOptions } from "@/sanity/live";

import { resolveArticlePresentation } from "./article-template-data";
import { FastArticleLayout } from "./FastArticleLayout";
import type { PaywallBannerVariant } from "./PaywallBanner";
import { SlowArticleLayout } from "./SlowArticleLayout";
import type { ArticleForRoute } from "./get-article-for-route";
import { TrackedArticle } from "./TrackedArticle";

type ArticlePageContentProps = Readonly<{
  article: ArticleForRoute;
  fetchOptions: RequestFetchOptions;
  globalSettings: GLOBAL_SETTINGS_QUERY_RESULT;
  locked: boolean;
  paywallBannerVariant?: PaywallBannerVariant;
  freeRemaining?: number;
}>;

export function ArticlePageContent({
  article,
  fetchOptions,
  globalSettings,
  locked,
  paywallBannerVariant,
  freeRemaining,
}: ArticlePageContentProps) {
  const presentation = resolveArticlePresentation(article);

  const recommendationsFlag =
    globalSettings?.articlePageStandardAndFastRecommendations ?? null;
  const youMayAlsoLikeFlag = globalSettings?.slowArticleYouMayAlsoLike ?? null;

  return (
    <>
      <GlobalNavigation variant={presentation.navVariant} />
      <main>
        <ArticleViewTracker articleId={article._id} />
        <TrackedArticle articleId={article._id}>
          {presentation.template === "slow" ? (
            <SlowArticleLayout
              article={article}
              fetchOptions={fetchOptions}
              heroStyle={presentation.heroStyle}
              youMayAlsoLikeFlag={youMayAlsoLikeFlag}
              locked={locked}
              paywallBannerVariant={paywallBannerVariant}
              freeRemaining={freeRemaining}
            />
          ) : (
            <FastArticleLayout
              article={article}
              fetchOptions={fetchOptions}
              recommendationsFlag={recommendationsFlag}
              locked={locked}
              paywallBannerVariant={paywallBannerVariant}
              freeRemaining={freeRemaining}
            />
          )}
        </TrackedArticle>
      </main>
    </>
  );
}
