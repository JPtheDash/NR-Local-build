import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import { AdContentPackage } from "@/components/AdContentPackage/AdContentPackage";
import { AuthorContentPackageServer } from "@/components/AuthorContentPackage/AuthorContentPackageServer";
import { FastAndSlowContentPackageWithRecommendations } from "@/components/FastAndSlowContentPackage/FastAndSlowContentPackageWithRecommendations";
import { Featured1Up } from "@/components/Featured1Up/Featured1Up";
import { mapFeatured1UpContentPackageToProps } from "@/components/Featured1Up/map-featured-1-up-content-package";
import { HighDensityContentPackageServer } from "@/components/HighDensityContentPackage/HighDensityContentPackageServer";
import { HighDensityTrendingContentPackage } from "@/components/HighDensityContentPackage/HighDensityTrendingContentPackage";
import { ImmersiveFeaturedContentPackage } from "@/components/ImmersiveFeaturedContentPackage/ImmersiveFeaturedContentPackage";
import { LowDensityContentPackageServer } from "@/components/LowDensityContentPackage/LowDensityContentPackageServer";
import { NewsletterPromoContentPackage } from "@/components/NewsletterPromo/NewsletterPromoContentPackage";
import { MostPopularContentPackage } from "@/components/StickyAdContentPackage/MostPopularContentPackage";
import { StandardCardPackage } from "@/components/StandardCardPackage/StandardCardPackage";
import { mapStandardCardPackageToProps } from "@/components/StandardCardPackage/map-standard-card-package";
import { StickyAdContentPackage } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { TopicContentPackage } from "@/components/TopicContentPackage/TopicContentPackage";
import { TopicListContentPackage } from "@/components/TopicListContentPackage/TopicListContentPackage";
import { mapTopicListContentPackageToProps } from "@/components/TopicListContentPackage/map-topic-list-content-package";
import type { HomePageRecommendationsFlag } from "@/lib/recombee/home-page-recommended-articles";
import { sanityImageToProps } from "@/sanity/image";
import { mapAdContentPackage } from "@/sanity/map-ad-content-package";
import { mapImmersiveFeaturedContentPackage } from "@/sanity/map-immersive-featured-content-package";
import { mapNewsletterContentPackage } from "@/sanity/map-newsletter-content-package";
import { mapStickyAdContentPackage } from "@/sanity/map-sticky-ad-content-package";
import { mapTopicContentPackage } from "@/sanity/map-topic-content-package";
import { mapVideoFirstContentPackage } from "@/sanity/map-video-first-content-package";
import { VideoFirstContentPackage } from "@/components/VideoFirstContentPackage/VideoFirstContentPackage";

type HomePage = NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>;
type ContentPackage = NonNullable<HomePage["contentPackages"]>[number];

type HomePageContentPackagesProps = Readonly<{
  homePage: HomePage;
  flag: HomePageRecommendationsFlag;
}>;

export function HomePageContentPackages({
  homePage,
  flag,
}: HomePageContentPackagesProps) {
  return (
    <>
      {homePage.contentPackages?.map((block) => (
        <ContentPackageBlock
          contentPackage={block}
          flag={flag}
          key={block._key}
        />
      ))}
    </>
  );
}

function ContentPackageBlock({
  contentPackage,
  flag,
}: Readonly<{
  contentPackage: ContentPackage;
  flag: HomePageRecommendationsFlag;
}>) {
  // Fast & Slow is the only package that reads per-request data (recommendations).
  if (contentPackage._type === "fastSlowContentPackage") {
    return (
      <FastAndSlowContentPackageWithRecommendations
        contentPackage={contentPackage}
        flag={flag}
      />
    );
  }

  return <StaticContentPackageBlock contentPackage={contentPackage} />;
}

// eslint-disable-next-line complexity, sonarjs/cognitive-complexity -- flat per-type dispatch; a long switch is clearer than obfuscating the cases
function StaticContentPackageBlock({
  contentPackage,
}: Readonly<{ contentPackage: ContentPackage }>) {
  switch (contentPackage._type) {
    case "featured1UpContentPackage": {
      const props = mapFeatured1UpContentPackageToProps(contentPackage);
      return props == null ? null : <Featured1Up {...props} />;
    }
    case "topicPackage": {
      const props = mapTopicContentPackage(contentPackage, sanityImageToProps);
      return props == null ? null : <TopicContentPackage {...props} />;
    }
    case "immersiveFeaturedContentPackage": {
      const props = mapImmersiveFeaturedContentPackage(contentPackage);
      return props == null ? null : (
        <ImmersiveFeaturedContentPackage {...props} />
      );
    }
    case "lowDensityContentPackage": {
      return <LowDensityContentPackageServer contentPackage={contentPackage} />;
    }
    case "authorContentPackage": {
      return <AuthorContentPackageServer contentPackage={contentPackage} />;
    }
    case "standardCardPackage": {
      const props = mapStandardCardPackageToProps(contentPackage);
      return props == null ? null : <StandardCardPackage {...props} />;
    }
    case "topicListContentPackage": {
      const props = mapTopicListContentPackageToProps(contentPackage);
      return props == null ? null : <TopicListContentPackage {...props} />;
    }
    case "highDensityContentPackage": {
      return (
        <HighDensityContentPackageServer contentPackage={contentPackage} />
      );
    }
    case "highDensityTrendingContentPackage": {
      return (
        <HighDensityTrendingContentPackage contentPackage={contentPackage} />
      );
    }
    case "mostPopularContentPackage": {
      return <MostPopularContentPackage contentPackage={contentPackage} />;
    }
    case "stickyAdContentPackage": {
      const props = mapStickyAdContentPackage(contentPackage);
      return props == null ? null : <StickyAdContentPackage {...props} />;
    }
    case "adContentPackage": {
      const props = mapAdContentPackage(contentPackage);
      return props == null ? null : <AdContentPackage {...props} />;
    }
    case "videoFirstContentPackage": {
      const props = mapVideoFirstContentPackage(
        contentPackage,
        sanityImageToProps,
      );
      return props == null ? null : (
        <VideoFirstContentPackage {...props} topSpacing={false} />
      );
    }
    case "newsletterContentPackage": {
      const props = mapNewsletterContentPackage(
        contentPackage,
        sanityImageToProps,
      );
      return props == null ? null : (
        <NewsletterPromoContentPackage {...props} />
      );
    }
    default:
      return null;
  }
}
