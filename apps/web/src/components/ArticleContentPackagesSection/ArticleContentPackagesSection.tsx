import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { DeferredArticleContentPackages } from "@/components/ArticleContentPackagesSection/DeferredArticleContentPackages";
import type { SlowArticleYouMayAlsoLikeServerProps } from "@/components/SlowArticleYouMayAlsoLike/SlowArticleYouMayAlsoLikeServer";
import { SlowArticleYouMayAlsoLikeServer } from "@/components/SlowArticleYouMayAlsoLike/SlowArticleYouMayAlsoLikeServer";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import type { ArticleContentPackagesData } from "@/sanity/map-article-content-packages";

export type ArticleContentPackagesSectionProps = Readonly<{
  contentPackagesFetcher: () => Promise<ArticleContentPackagesData>;
  youMayAlsoLike?: SlowArticleYouMayAlsoLikeServerProps;
}>;

export const ArticleContentPackagesSection = ({
  contentPackagesFetcher,
  youMayAlsoLike,
}: ArticleContentPackagesSectionProps) => (
  <>
    <AdPlaceholder
      breaker
      variant={FREESTAR_AD_PLACEMENT_USAGE.articleTopBreaker.variant}
      slotId="article-top-breaker-ad"
    />
    {youMayAlsoLike && <SlowArticleYouMayAlsoLikeServer {...youMayAlsoLike} />}
    <DeferredArticleContentPackages fetcher={contentPackagesFetcher} />
    <AdPlaceholder
      breaker
      variant={FREESTAR_AD_PLACEMENT_USAGE.articleBottomBreaker.variant}
      slotId="article-bottom-breaker-ad"
    />
  </>
);

ArticleContentPackagesSection.displayName = "ArticleContentPackagesSection";
