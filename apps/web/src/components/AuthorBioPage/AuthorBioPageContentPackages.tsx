import { getT } from "next-i18next/server";
import { stegaClean } from "next-sanity";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { AuthorContentPackageServer } from "@/components/AuthorContentPackage/AuthorContentPackageServer";
import { MediaRowPackage } from "@/components/MediaRowPackage/MediaRowPackage";
import { AuthorSocialFeedPackageServer } from "@/components/AuthorSocialFeedPackage/AuthorSocialFeedPackageServer";
import { AuthorSocialQuotesPackage } from "@/components/AuthorSocialQuotesPackage/AuthorSocialQuotesPackage";
import { mapAuthorSocialQuotesPackage } from "@/components/AuthorSocialQuotesPackage/map-author-social-quotes-package";
import { AuthorStoriesPackage } from "@/components/AuthorStoriesPackage/AuthorStoriesPackage";
import { StandardCardPackage } from "@/components/StandardCardPackage/StandardCardPackage";
import type {
  AuthorBioContentPackage,
  AuthorBioPage,
} from "@/components/AuthorBioPage/author-bio-page-types";
import {
  AUTHOR_BIO_SECTION_IDS,
  resolveAuthorBioContentPackages,
} from "@/components/AuthorBioPage/author-bio-page-defaults";
import { mapAuthorFeaturedContentPackage } from "@/components/AuthorBioPage/map-author-featured-content-package";
import { mapAuthorMediaPackageEpisodes } from "@/components/AuthorBioPage/map-author-media-package";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { mapNewsletter } from "@/sanity/map-topic-content-package";
import { sanityImageToProps } from "@/sanity/image";

const authorFirstName = (page: AuthorBioPage): string =>
  stegaClean(page.firstName ?? "").trim() ||
  stegaClean(page.displayNameByline ?? "").trim();

// Stub until the videos listing page exists
const authorVideosHref = (authorId: string): string => {
  const query = new URLSearchParams({ $filter: `(author eq ${authorId})` });
  return `/videos?${query.toString()}`;
};

type AuthorBioPageContentPackagesProps = Readonly<{
  page: AuthorBioPage;
}>;

export function AuthorBioPageContentPackages({
  page,
}: AuthorBioPageContentPackagesProps) {
  const packages = resolveAuthorBioContentPackages(page);

  return (
    <>
      {packages.map((contentPackage) => (
        <AuthorBioContentPackageBlock
          contentPackage={contentPackage}
          key={contentPackage._key}
          page={page}
        />
      ))}
    </>
  );
}

const packageLabel = (
  sectionHeader: string | null | undefined,
  fallback: string,
): string => stegaClean(sectionHeader ?? "").trim() || fallback;

// eslint-disable-next-line complexity -- flat per-type dispatch; a long switch is clearer than obfuscating the cases
async function AuthorBioContentPackageBlock({
  contentPackage,
  page,
}: Readonly<{
  contentPackage: AuthorBioContentPackage;
  page: AuthorBioPage;
}>) {
  const { t } = await getT("author-bio-page", { lng: "en" });
  switch (contentPackage._type) {
    case "authorFeaturedContentPackage": {
      const props = mapAuthorFeaturedContentPackage(
        {
          featuredItem: contentPackage.featuredItem ?? null,
          secondaryItems: contentPackage.secondaryItems ?? null,
        },
        page.latestArticles,
        packageLabel(contentPackage.sectionHeader, t("defaultFeaturedHeader")),
      );
      // The blue band extends to the viewport edges; the package's own
      // grid-standard margins would otherwise inset the background.
      return props == null ? null : (
        <div className="bg-bg-base-secondary w-full">
          <StandardCardPackage {...props} className="bg-transparent" />
        </div>
      );
    }
    case "authorSocialQuotesContentPackage": {
      const quotes = mapAuthorSocialQuotesPackage(
        { quotes: contentPackage.quotes ?? null },
        stegaClean(page.displayNameByline ?? "").trim(),
      );
      return (
        <AuthorSocialQuotesPackage
          label={packageLabel(
            contentPackage.sectionHeader,
            t("defaultSocialHeader"),
          )}
          quotes={quotes}
        />
      );
    }
    case "authorSocialFeedContentPackage": {
      return (
        <AuthorSocialFeedPackageServer
          id={AUTHOR_BIO_SECTION_IDS.socialFeed}
          label={packageLabel(
            contentPackage.sectionHeader,
            t("defaultSocialHeader"),
          )}
          postUrls={contentPackage.postUrls ?? undefined}
        />
      );
    }
    case "authorAdvertisementContentPackage": {
      return (
        <div className="w-full">
          <AdPlaceholder
            breaker
            className="hidden lg:flex"
            variant={FREESTAR_AD_PLACEMENT_USAGE.hubTopBreakerDesktop.variant}
          />
          <AdPlaceholder
            breaker
            className="lg:hidden"
            variant={FREESTAR_AD_PLACEMENT_USAGE.hubTopBreakerMobile.variant}
          />
        </div>
      );
    }
    case "authorMediaContentPackage": {
      const episodes = mapAuthorMediaPackageEpisodes(
        { featuredEpisodes: contentPackage.featuredEpisodes ?? null },
        page.latestEpisodes,
        {
          audio: t("podcastFallbackEyebrow"),
          video: t("videoFallbackEyebrow"),
        },
      );
      const viewAllHref =
        stegaClean(contentPackage.viewAllHref ?? "").trim() ||
        authorVideosHref(page._id);
      // The blue band extends to the viewport edges; the package's own
      // grid-standard margins would otherwise inset the background.
      return episodes.length === 0 ? null : (
        <div className="themedark bg-bg-base-secondary w-full">
          <MediaRowPackage
            episodes={episodes}
            id={AUTHOR_BIO_SECTION_IDS.media}
            label={packageLabel(
              contentPackage.sectionHeader,
              t("defaultMediaHeader", { name: authorFirstName(page) }),
            )}
            viewAllHref={viewAllHref}
          />
        </div>
      );
    }
    case "authorStoriesContentPackage": {
      if (page.articlesTotal === 0) {
        return null;
      }
      const newsletter = mapNewsletter(
        contentPackage.newsletter ?? null,
        sanityImageToProps,
      );
      return (
        <AuthorStoriesPackage
          authorId={page._id}
          heading={packageLabel(
            contentPackage.sectionHeader,
            t("defaultStoriesHeader"),
          )}
          id={AUTHOR_BIO_SECTION_IDS.stories}
          newsletter={newsletter ?? undefined}
        />
      );
    }
    case "authorContentPackage": {
      // Defaults to the home page's curated author package, so editors
      // maintain one author list; with neither picked the package falls back
      // to the /authors listing.
      const homePackage = page.homeAuthorPackage;
      const hasCuratedAuthors =
        (contentPackage.featuredAuthors ?? []).length > 0;
      const featuredAuthors = hasCuratedAuthors
        ? contentPackage.featuredAuthors
        : (homePackage?.featuredAuthors ?? null);
      const fallbackLabel =
        stegaClean(homePackage?.sectionLabel ?? "").trim() ||
        t("defaultVoicesHeader");
      return (
        <AuthorContentPackageServer
          contentPackage={{
            ...contentPackage,
            sectionLabel: packageLabel(
              contentPackage.sectionLabel,
              fallbackLabel,
            ),
            featuredAuthors,
          }}
        />
      );
    }
    default:
      return null;
  }
}
