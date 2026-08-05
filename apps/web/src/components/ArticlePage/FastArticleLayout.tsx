import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { ArticleAuthor } from "@/components/ArticleAuthor/ArticleAuthor";
import { ArticleRecommendationsRailServer } from "@/components/ArticleRecommendationsRail/ArticleRecommendationsRailServer";
import { ArticleContentPackagesServer } from "@/components/ArticleContentPackagesServer/ArticleContentPackagesServer";
import { FastArticleHero } from "@/components/ArticleHero/FastArticleHero";
import type { ArticleMediaData } from "@/components/ArticleMedia/ArticleMedia";
import { ArticleTags } from "@/components/ArticleTags/ArticleTags";
import { ArticleToolbar } from "@/components/ArticleToolbar/ArticleToolbar";
import { CommentsSection } from "@/components/CommentsSection/CommentsSection";
import { KeyTakeaways } from "@/components/KeyTakeaways/KeyTakeaways";
import { formatPublishedLabel } from "@/lib/articles/format-published-label";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { sanityImageToProps } from "@/sanity/image";
import { mapAuthorList } from "@/sanity/map-authors";
import { mapTopicList } from "@/sanity/map-topics";
import type { RequestFetchOptions } from "@/sanity/live";
import { Spacer } from "@/components/ui/spacer/spacer";
import { ArticleAudioEmbed } from "@/components/ArticleBody/ArticleAudioEmbed";

import type { ArticlePageRecommendationsFlag } from "@/lib/recombee/article-page-recommended-articles";

import { ArticleBodyOrTeaser } from "./ArticleBodyOrTeaser";
import { PaywallGate } from "./PaywallGate";
import type { PaywallBannerVariant } from "./PaywallBanner";
import type { ArticleTemplateArticle } from "./article-template-data";
import {
  articlePathFromShareUrl,
  articleShareUrl,
  mapArticleTags,
  mapInlineRecirculationArticles,
  mapPrimaryArticleAuthor,
} from "./article-template-data";

type FastArticleLayoutProps = Readonly<{
  article: ArticleTemplateArticle;
  fetchOptions: RequestFetchOptions;
  recommendationsFlag: ArticlePageRecommendationsFlag;
  locked: boolean;
  paywallBannerVariant?: PaywallBannerVariant;
  freeRemaining?: number;
}>;

const resolveMedia = (
  article: ArticleTemplateArticle,
): ArticleMediaData | undefined => {
  const heroImage = sanityImageToProps(article.heroImage, {
    width: 720,
    height: 432,
  });

  return heroImage ? { kind: "image", image: heroImage } : undefined;
};

export const FastArticleLayout = ({
  article,
  fetchOptions,
  recommendationsFlag,
  locked,
  paywallBannerVariant,
  freeRemaining,
}: FastArticleLayoutProps) => {
  const title = article.title ?? "";
  const authors = mapAuthorList(article.authors);
  const primaryAuthor = mapPrimaryArticleAuthor(article.authors);
  const tags = mapArticleTags(article.tags);
  const inlineRecirculation = mapInlineRecirculationArticles(
    article.relatedContent?.relatedArticles,
  );
  const shareUrl = articleShareUrl(article);
  const articlePath = articlePathFromShareUrl(shareUrl);

  return (
    <>
      <FastArticleHero
        authors={authors}
        dek={article.summaryDek || undefined}
        media={resolveMedia(article)}
        publicationDate={article.publicationDate ?? undefined}
        publishedLabel={formatPublishedLabel(article.publicationDate)}
        shareUrl={shareUrl}
        showArchiveBadge={article.isArchivalContent === true}
        title={title}
        topics={mapTopicList(article.topics)}
      />
      <Spacer size="lg" />
      <div className="grid-standard">
        <div className="col-span-4 flex flex-col gap-10 md:col-span-12 lg:col-span-6 lg:col-start-2">
          <ArticleToolbar
            articleId={article._id}
            title={title}
            url={shareUrl}
            articlePath={articlePath}
            pdfDownloadUrl={article.pdfDownloadUrl}
            pdfDownloadFileName={article.pdfDownloadFileName}
          />
          <ArticleAudioEmbed
            articleType={article.articleType}
            simplecastEpisodeId={article.simplecastEpisodeId}
            simplecastMp3Url={article.simplecastMp3Url}
          />
          <KeyTakeaways whyThisMatters={article.whyThisMatters} />
          <ArticleBodyOrTeaser
            article={article}
            layout="standard"
            locked={locked}
            inlineRecirculation={inlineRecirculation}
          />
        </div>
        <aside className="col-span-4 flex flex-col gap-10 md:col-span-12 lg:col-span-3 lg:col-start-9">
          <ArticleRecommendationsRailServer
            flag={recommendationsFlag}
            articleId={article._id}
          />
          <AdPlaceholder
            variant={FREESTAR_AD_PLACEMENT_USAGE.articleSideRail.variant}
            slotId="article-side-rail-ad"
            includeBackground={false}
            className="[&_div]:bg-bg-ads-default p-0"
          />
        </aside>
      </div>
      <PaywallGate
        article={article}
        locked={locked}
        paywallBannerVariant={paywallBannerVariant}
        freeRemaining={freeRemaining}
      />
      {(Boolean(primaryAuthor) || tags.length > 0) && (
        <>
          <Spacer size="md" className="col-span-4 md:col-span-12" />
          <div className="grid-standard">
            {primaryAuthor && (
              <ArticleAuthor
                className="col-span-4 md:col-span-12 lg:col-span-6 lg:col-start-2"
                name={primaryAuthor.name}
                href={primaryAuthor.href}
                firstName={primaryAuthor.firstName}
                lastName={primaryAuthor.lastName}
                image={primaryAuthor.image}
                bio={primaryAuthor.bio}
                id={primaryAuthor.id}
              />
            )}
            <ArticleTags
              className="col-span-4 md:col-span-12 lg:col-span-6 lg:col-start-2"
              tags={tags}
            />
          </div>
        </>
      )}
      <CommentsSection containerId={article._id} />
      <ArticleContentPackagesServer
        article={article}
        fetchOptions={fetchOptions}
      />
    </>
  );
};
