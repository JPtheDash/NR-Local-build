import type {
  AuthorBioContentPackage,
  AuthorBioPage,
} from "@/components/AuthorBioPage/author-bio-page-types";

export const AUTHOR_BIO_SECTION_IDS = {
  media: "media",
  socialFeed: "social-feed",
  stories: "stories",
} as const;

/** The dynamic-only layout rendered until an editor configures the page. */
const DEFAULT_PACKAGES: AuthorBioContentPackage[] = [
  {
    _key: "default-featured",
    _type: "authorFeaturedContentPackage",
    internalLabel: null,
    sectionHeader: null,
    featuredItem: null,
    secondaryItems: null,
  },
  {
    _key: "default-social-feed",
    _type: "authorSocialFeedContentPackage",
    internalLabel: null,
    sectionHeader: null,
    postUrls: null,
  },
  {
    _key: "default-advertisement",
    _type: "authorAdvertisementContentPackage",
    internalLabel: null,
  },
  {
    _key: "default-media",
    _type: "authorMediaContentPackage",
    internalLabel: null,
    sectionHeader: null,
    viewAllHref: null,
    featuredEpisodes: null,
  },
  {
    _key: "default-stories",
    _type: "authorStoriesContentPackage",
    internalLabel: null,
    sectionHeader: null,
    newsletter: null,
  },
  {
    _key: "default-voices",
    _type: "authorContentPackage",
    internalLabel: null,
    sectionLabel: null,
    featuredAuthorId: null,
    featuredAuthors: null,
  },
];

export const resolveAuthorBioContentPackages = (
  page: AuthorBioPage,
): AuthorBioContentPackage[] => {
  const configured = page.contentPackages ?? [];
  return configured.length > 0 ? configured : DEFAULT_PACKAGES;
};
