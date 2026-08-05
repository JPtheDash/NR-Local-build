import type { HeroStyle } from "@nr/sanity/lib/article/article-template";
import { isStandardArticle } from "@nr/sanity/lib/article/article-type-guards";
import { getT } from "next-i18next/server";

import { ArticleAuthor } from "@/components/ArticleAuthor/ArticleAuthor";
import { ArticleContentPackagesServer } from "@/components/ArticleContentPackagesServer/ArticleContentPackagesServer";
import { ArticleHeroCaption } from "@/components/ArticleHero/ArticleHeroCaption";
import { ArticleHeroImmersive } from "@/components/ArticleHero/ArticleHeroImmersive";
import { SlowArticleHero } from "@/components/ArticleHero/SlowArticleHero";
import { ArticleTags } from "@/components/ArticleTags/ArticleTags";
import { ArticleToolbar } from "@/components/ArticleToolbar/ArticleToolbar";
import { CommentsSection } from "@/components/CommentsSection/CommentsSection";
import { InlineBanner } from "@/components/InlineBanner/InlineBanner";
import { KeyTakeaways } from "@/components/KeyTakeaways/KeyTakeaways";
import { MagazineGroup } from "@/components/MagazineGroup/MagazineGroup";
import { ArticleTableOfContents } from "@/components/ArticleTableOfContents/ArticleTableOfContents";
import { buildTableOfContentsItems } from "@/components/ArticleTableOfContents/build-table-of-contents-items";
import type { SlowArticleMediaData } from "@/components/SlowArticleMedia/SlowArticleMedia";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { formatPublishedLabel } from "@/lib/articles/format-published-label";
import type { SlowArticleYouMayAlsoLikeFlag } from "@/lib/recombee/slow-article-you-may-also-like";
import { sanityImageToProps } from "@/sanity/image";
import { mapAuthorList } from "@/sanity/map-authors";
import { mapTopicList } from "@/sanity/map-topics";
import { ArticleAudioEmbed } from "@/components/ArticleBody/ArticleAudioEmbed";
import type { RequestFetchOptions } from "@/sanity/live";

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

type SlowArticleLayoutProps = Readonly<{
  article: ArticleTemplateArticle;
  fetchOptions: RequestFetchOptions;
  heroStyle: HeroStyle;
  youMayAlsoLikeFlag: SlowArticleYouMayAlsoLikeFlag;
  locked: boolean;
  paywallBannerVariant?: PaywallBannerVariant;
  freeRemaining?: number;
}>;

const resolveMedia = (
  article: ArticleTemplateArticle,
): SlowArticleMediaData | undefined => {
  const featuredVideoUrl = article.featuredVideo?.url ?? undefined;
  const featuredVideoFileUrl = article.featuredVideo?.fileUrl ?? undefined;
  const heroImage = sanityImageToProps(article.heroImage, {
    width: 720,
    height: 432,
  });

  if (heroImage && (featuredVideoUrl || featuredVideoFileUrl)) {
    return {
      kind: "video",
      url: featuredVideoUrl,
      fileUrl: featuredVideoFileUrl,
      thumbnail: heroImage,
      orientation:
        article.featuredVideo?.orientation === "vertical"
          ? "vertical"
          : "horizontal",
    };
  }

  return heroImage ? { kind: "image", image: heroImage } : undefined;
};

type SlowArticleLayoutHeroProps = Readonly<{
  article: ArticleTemplateArticle;
  authors: ReturnType<typeof mapAuthorList>;
  heroStyle: HeroStyle;
  shareUrl: string | null;
  title: string;
}>;

function SlowArticleLayoutHero({
  article,
  authors,
  heroStyle,
  shareUrl,
  title,
}: SlowArticleLayoutHeroProps) {
  const sharedHeroProps = {
    authors,
    dek: article.summaryDek || undefined,
    publicationDate: article.publicationDate ?? undefined,
    publishedLabel: formatPublishedLabel(article.publicationDate),
    shareUrl,
    showArchiveBadge: article.isArchivalContent === true,
    title,
    topics: mapTopicList(article.topics),
  };

  if (heroStyle === "immersive") {
    return (
      <ArticleHeroImmersive
        {...sharedHeroProps}
        image={sanityImageToProps(article.heroImage, {
          width: 1440,
          height: 720,
        })}
      />
    );
  }

  return <SlowArticleHero {...sharedHeroProps} media={resolveMedia(article)} />;
}

export const SlowArticleLayout = async ({
  article,
  fetchOptions,
  heroStyle,
  youMayAlsoLikeFlag,
  locked,
  paywallBannerVariant,
  freeRemaining,
}: SlowArticleLayoutProps) => {
  const { t } = await getT("article", { lng: "en" });
  const title = article.title ?? "";
  const authors = mapAuthorList(article.authors);
  const primaryAuthor = mapPrimaryArticleAuthor(article.authors);
  const tags = mapArticleTags(article.tags);
  const inlineRecirculation = mapInlineRecirculationArticles(
    article.relatedContent?.relatedArticles,
  );
  const shareUrl = articleShareUrl(article);
  const articlePath = articlePathFromShareUrl(shareUrl);
  const tableOfContentsItems = buildTableOfContentsItems(article.bodyCopy);

  return (
    <>
      <SlowArticleLayoutHero
        article={article}
        authors={authors}
        heroStyle={heroStyle}
        shareUrl={shareUrl}
        title={title}
      />
      <Spacer size="lg" className="hidden lg:block" />
      <div className="grid-standard">
        <aside className="col-span-4 flex flex-col gap-6 pt-6 md:col-span-12 lg:col-span-3 lg:pt-0">
          <div className="bg-bg-card-magazine-primary -mx-5 flex flex-col gap-6 px-5 pt-6 has-[>:only-child]:hidden lg:mx-0 lg:bg-transparent lg:p-0">
            {article.heroImageCaption && (
              <ArticleHeroCaption
                className="lg:hidden"
                caption={article.heroImageCaption}
              />
            )}
            {article.magazineIssue ? (
              <MagazineGroup magazineIssue={article.magazineIssue} />
            ) : (
              isStandardArticle(article) && (
                <InlineBanner
                  variant="onlineExclusive"
                  badgeLabel={t("onlineExclusiveBadgeLabel")}
                  detail={t("onlineExclusiveDetail")}
                />
              )
            )}
            <Separator className="lg:hidden" orientation="horizontal" />
          </div>
          <ArticleTableOfContents
            items={tableOfContentsItems}
            linked={!locked}
          />
        </aside>
        <div className="col-span-4 flex flex-col gap-10 md:col-span-12 lg:col-span-6">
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
            layout="immersive"
            locked={locked}
            inlineRecirculation={inlineRecirculation}
          />
        </div>
        <aside className="col-span-4 flex flex-col gap-6 md:col-span-12 lg:col-span-3">
          {article.heroImageCaption && (
            <ArticleHeroCaption
              className="hidden lg:flex"
              caption={article.heroImageCaption}
            />
          )}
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
          {locked && (
            <Spacer size="xs" className="col-span-4 md:col-span-12 lg:hidden" />
          )}
          <Spacer size="md" className="hidden lg:col-span-12 lg:block" />
          <div className="grid-standard">
            {primaryAuthor && (
              <ArticleAuthor
                className="article-body-breakout col-span-4 md:col-span-12 lg:col-span-6 lg:col-start-4"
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
              className="col-span-4 md:col-span-12 lg:col-span-6 lg:col-start-4"
              tags={tags}
            />
          </div>
        </>
      )}
      <CommentsSection containerId={article._id} />
      <ArticleContentPackagesServer
        article={article}
        fetchOptions={fetchOptions}
        youMayAlsoLike={{ flag: youMayAlsoLikeFlag, articleId: article._id }}
      />
    </>
  );
};
