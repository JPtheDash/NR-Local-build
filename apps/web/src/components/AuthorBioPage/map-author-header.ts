import { stegaClean } from "next-sanity";

import type { AuthorHeaderProps } from "@/components/AuthorHeader/AuthorHeader";
import type {
  AuthorSocialLink,
  AuthorSubNavSection,
} from "@/components/AuthorHeader/author-header-types";
import {
  AUTHOR_BIO_SECTION_IDS,
  resolveAuthorBioContentPackages,
} from "@/components/AuthorBioPage/author-bio-page-defaults";
import type {
  AuthorBioContentPackage,
  AuthorBioPage,
} from "@/components/AuthorBioPage/author-bio-page-types";
import type { AuthorMediaFallbackEyebrows } from "@/components/AuthorBioPage/map-author-media-package";
import { mapAuthorMediaPackageEpisodes } from "@/components/AuthorBioPage/map-author-media-package";

const mapSocialLinks = (page: AuthorBioPage): AuthorSocialLink[] =>
  (page.socialMediaAccounts ?? []).flatMap((account) => {
    const platform = stegaClean(account.platform ?? "").trim();
    const url = stegaClean(account.url ?? "").trim();
    return platform && url ? [{ platform, url }] : [];
  });

type TranslateSubNav = (
  key: "tabArticles" | "tabPodcasts" | "tabSocialFeed" | "tabVideos",
) => string;

const sectionEntriesFor = (
  contentPackage: AuthorBioContentPackage,
  page: AuthorBioPage,
  t: TranslateSubNav,
  mediaFallbackEyebrows: AuthorMediaFallbackEyebrows,
): AuthorSubNavSection[] => {
  switch (contentPackage._type) {
    case "authorStoriesContentPackage": {
      if (page.articlesTotal === 0) {
        return [];
      }
      return [{ id: AUTHOR_BIO_SECTION_IDS.stories, label: t("tabArticles") }];
    }
    case "authorMediaContentPackage": {
      const episodes = mapAuthorMediaPackageEpisodes(
        contentPackage,
        page.latestEpisodes,
        mediaFallbackEyebrows,
      );
      if (episodes.length === 0) {
        return [];
      }
      const hasPodcasts = episodes.some(
        (episode) => episode.mediaType === "audio",
      );
      const hasVideos = episodes.some(
        (episode) => episode.mediaType === "video",
      );
      return [
        ...(hasPodcasts
          ? [{ id: AUTHOR_BIO_SECTION_IDS.media, label: t("tabPodcasts") }]
          : []),
        ...(hasVideos
          ? [{ id: AUTHOR_BIO_SECTION_IDS.media, label: t("tabVideos") }]
          : []),
      ];
    }
    case "authorSocialFeedContentPackage": {
      // Auto-loading recent posts is not yet supported, so the section (and
      // its tab) only exists when post URLs are curated.
      const hasCuratedPosts = (contentPackage.postUrls ?? []).length > 0;
      if (!hasCuratedPosts) {
        return [];
      }
      return [
        { id: AUTHOR_BIO_SECTION_IDS.socialFeed, label: t("tabSocialFeed") },
      ];
    }
    default: {
      return [];
    }
  }
};

/** One tab per section that will actually have content, in package order. */
export const buildAuthorSubNavSections = (
  page: AuthorBioPage,
  t: TranslateSubNav,
  mediaFallbackEyebrows: AuthorMediaFallbackEyebrows,
): AuthorSubNavSection[] => {
  const entries = resolveAuthorBioContentPackages(page).flatMap(
    (contentPackage) =>
      sectionEntriesFor(contentPackage, page, t, mediaFallbackEyebrows),
  );

  return entries.filter(
    (entry, index) =>
      entries.findIndex(
        (other) => other.id === entry.id && other.label === entry.label,
      ) === index,
  );
};

export function mapAuthorHeader(
  page: AuthorBioPage,
  sections: AuthorSubNavSection[],
): AuthorHeaderProps {
  return {
    authorId: page._id,
    name: stegaClean(page.displayNameByline ?? "").trim(),
    headshot: {
      ...(page.headshot == null ? {} : { image: page.headshot }),
      firstName: stegaClean(page.firstName ?? "").trim(),
      lastName: stegaClean(page.lastName ?? "").trim(),
    },
    shortBio: page.shortBio ?? [],
    bio: page.bio == null || page.bio.length === 0 ? undefined : page.bio,
    socialLinks: mapSocialLinks(page),
    sections,
  };
}
