/* eslint max-lines: "off" */

import { defineQuery } from "groq";

import {
  articleCardProjection,
  articleCardSecondaryProjection,
  authorCardArticleProjection,
  magazineArchiveProjection,
} from "./fragments/article-card";
import {
  articleExpandableListItemProjection,
  articleListItemProjection,
} from "./fragments/article-list-item";
import { articleSyncProjection } from "./fragments/article-sync";
import { authorCardProjection } from "./fragments/author";
import { expandedMenuSlotProjection } from "./fragments/expanded-menu-slot";
import { footerCtaProjection } from "./fragments/footer";
import {
  articleBodyCopyProjection,
  fullArticleProjection,
} from "./fragments/full-article";
import {
  heroImageProjection,
  heroImageWithLqipProjection,
  sanityImageCardProjection,
} from "./fragments/hero-image";
import { lowDensityContentPackageProjection } from "./fragments/low-density-content-package";
import { videoArticleCardProjection } from "./fragments/video-article-card";
import { videoFirstEpisodeProjection } from "./fragments/video-first-episode";
import { sectionVisibleRefFilter } from "./fragments/section-projection";
import {
  paramSectionArticleFilter,
  sectionArticlesSearchFilter,
  sectionLatestArticles,
  sectionLatestEpisodes,
  sectionLogoProjection,
  sectionNewsletterProjection,
} from "./fragments/section-hub";
import {
  topicArticleIdsProjection,
  topicArticlesByIdsFilter,
  topicHubEntryProjection,
  topicHubL2TopicsProjection,
  topicL2TopicsProjection,
  topicParentProjection,
  topicVisibleRefFilter,
} from "./fragments/topic-projection";

// Enough dynamic articles per slot for the map layer to dedupe across all four
// slots and still fill each to ARTICLES_PER_SLOT (4 slots x 4 articles).
const HIGH_DENSITY_ARTICLES_BUFFER = 16;

/**
 * Per-topic cap for the sticky ad, and the total the mapper keeps after
 * deduping across topics — the two must stay equal for the slice to be lossless.
 * Each topic's list is already ordered by publication date, so anything in the
 * deduped global top N also ranks within its own topic's first N.
 */
export const STICKY_AD_ARTICLES_PER_TOPIC = 15;

// Four are rendered per topic; the rest are headroom for the mapper's
// cross-topic dedupe and its title/slug validity filter.
const TOPIC_LIST_ARTICLES_PER_TOPIC = 10;

const highDensitySlotProjection = /* groq */ `
  slotType,
  "standardCardList": standardCardList[]->{${articleCardProjection}},
  "smallCardList": smallCardList[]->{${articleCardProjection}},
  "videoCard": videoCard->{${videoArticleCardProjection}},
  "dynamicVideo": select(slotType == "videoCard" =>
    *[_type == "article" && articleType == "video" && featuredVideo.orientation == "vertical"]
      | order(_createdAt desc)[0] { ${videoArticleCardProjection} }
  ),
  "visibleSectionRefs": filters.sections[${sectionVisibleRefFilter}]._ref,
  "visibleTopicRefs": filters.topics[${topicVisibleRefFilter}]._ref,
  "taxonomyTagValues": filters.taxonomyTags[].value
`;

export const DYNAMIC_SLOT_ARTICLES_BY_REFS_QUERY = defineQuery(`*[
  _type == "article" &&
  defined(slug.current) &&
  (
    (references($sectionRefs) && section._ref in $sectionRefs) ||
    (references($topicRefs) && count(topics[_ref in $topicRefs]) > 0)
  )
] | order(publicationDate desc, _createdAt desc)[0...${HIGH_DENSITY_ARTICLES_BUFFER}] {
  ${articleCardProjection}
}`);

export const DYNAMIC_SLOT_ARTICLES_BY_TAGS_QUERY = defineQuery(`*[
  _type == "article" &&
  defined(slug.current) &&
  defined(tags[value in $taxonomyTagValues][0])
] | order(publicationDate desc, _createdAt desc)[0...${HIGH_DENSITY_ARTICLES_BUFFER}] {
  ${articleCardProjection}
}`);

/**
 * A low density package shows at most four items, and backfill only tops up
 * what the editor left unselected, so at most four are ever consumed. The
 * buffer covers the manual picks the mapper dedupes out plus items it drops
 * for a missing image, title or slug.
 */
export const LOW_DENSITY_ARTICLES_BUFFER = 12;

/**
 * `$verticalVideoOnly` narrows the pool to playable vertical videos for the
 * Video Card variant, matching the reference filter the Studio applies to its
 * manual picks. The other filtered variant, Magazine Cards, takes any article.
 */
const lowDensityVariantFilter = /* groq */ `
  ($verticalVideoOnly != true || (articleType == "video" && featuredVideo.orientation == "vertical"))
`;

export const LOW_DENSITY_DYNAMIC_ARTICLES_BY_REFS_QUERY =
  defineQuery(/* groq */ `*[
  _type == "article" &&
  defined(slug.current) &&
  ${lowDensityVariantFilter} &&
  (
    (references($sectionRefs) && section._ref in $sectionRefs) ||
    (references($topicRefs) && count(topics[_ref in $topicRefs]) > 0)
  )
] | order(publicationDate desc, _createdAt desc)[0...${LOW_DENSITY_ARTICLES_BUFFER}] {
  ${videoArticleCardProjection}
}`);

export const LOW_DENSITY_DYNAMIC_ARTICLES_BY_TAGS_QUERY =
  defineQuery(/* groq */ `*[
  _type == "article" &&
  defined(slug.current) &&
  ${lowDensityVariantFilter} &&
  defined(tags[value in $taxonomyTagValues][0])
] | order(publicationDate desc, _createdAt desc)[0...${LOW_DENSITY_ARTICLES_BUFFER}] {
  ${videoArticleCardProjection}
}`);

// The corner column renders a fixed triple and nothing above it dedupes, so
// three is the whole need — no buffer, unlike the high-density slots which
// merge four slots against one shared `seen` set.
const FAST_SLOW_CORNER_ARTICLES_COUNT = 3;

/**
 * The newest articles filed under the Fast & Slow package's corner section.
 *
 * Takes an id the caller has already vetted: ACTIVE_HOME_PAGE_QUERY only emits
 * `visibleCornerSectionRef` for a section that is not hidden on the frontend,
 * so this query does not re-check it. Adding that guard back here would
 * reintroduce a per-article correlated lookup — the thing being removed.
 *
 * Hoisted out of the page query because as a `^`-correlated sub-query this
 * exact filter, sort and projection was the entire cost of the
 * fastSlowContentPackage branch: removing it took ACTIVE_HOME_PAGE_QUERY from
 * 56.6s to 1.5s against the test dataset's 444k articles. Parameterised at the
 * top level against the same 229,787-article section it is 0.5s.
 */
export const FAST_SLOW_CORNER_ARTICLES_QUERY = defineQuery(`*[
  _type == "article" &&
  defined(slug.current) &&
  references($cornerSectionId) &&
  section._ref == $cornerSectionId
] | order(publicationDate desc, _createdAt desc)[0...${FAST_SLOW_CORNER_ARTICLES_COUNT}] {
  ${articleCardProjection}
}`);

// Per-author card shape shared by the "Our Voices" carousels and the author
// bio page's dynamic authors pool — identical so one mapper serves both.
// The articles each card lists come from AUTHOR_LATEST_ARTICLES_QUERY, not a
// sub-query here: as a sub-query it re-ran per author with no index behind it,
// costing 35s for one section's 37 authors.
const authorContentPackageAuthorProjection = /* groq */ `
  ${authorCardProjection},
  "podcastSeries": *[_type == "podcastSeries" && defined(slug.current) && ^._id in hosts[]._ref] | order(launchDate desc)[0] {
    title,
    "slug": slug.current
  }
`;

/**
 * One author's newest articles for their "Our Voices" card.
 *
 * `references($authorId)` is the index-backed narrowing — the same technique
 * the topic hub uses for `references(^.topicIds)` — which is what makes this
 * cheap enough to run once per author; the byline predicate then keeps the
 * match to bylines rather than any reference to the person, which would also
 * pull in the episodes they present or guest on.
 */
export const AUTHOR_LATEST_ARTICLES_QUERY = defineQuery(`*[
  _type == "article" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  references($authorId) &&
  $authorId in byline.authors[]._ref
] | order(publicationDate desc, _createdAt desc)[0...3] {
  ${authorCardArticleProjection}
}`);

// The /authors hub lists exactly the persons editorially flagged with
// displayInAuthorsList (migrated from WordPress's display-author-archive
// flag), so membership is a plain indexed predicate rather than a correlated
// byline check. Shared with AUTHOR_LISTING_AUTHORS_QUERY so the listing and
// the carousel that falls back to it cannot drift apart.
const authorListingFilter = /* groq */ `
  _type == "person" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  displayInAuthorsList == true
`;

// The `_id` tiebreak keeps page boundaries stable when names repeat.
const authorListingOrder = /* groq */ `order(lastName asc, firstName asc, _id asc)`;

// $q must be "" or a wildcard-suffixed term, e.g. "smith*".
const authorHubFilter = /* groq */ `
  ${authorListingFilter} &&
  ($q == "" || displayNameByline match $q || firstName match $q || lastName match $q)
`;

export const AUTHOR_HUB_PAGE_QUERY = defineQuery(`{
  "items": *[${authorHubFilter}]
    | ${authorListingOrder}[$offset...$end] {
    ${authorCardProjection},
    "shortBioText": pt::text(shortBio)
  },
  "total": count(*[${authorHubFilter}])
}`);

// The authors an "Our Voices" carousel shows when an editor has hand-picked
// none: the /authors listing itself, in its own order, shaped like the
// package's curated authors so one mapper serves both.
export const AUTHOR_LISTING_AUTHORS_QUERY =
  defineQuery(`*[${authorListingFilter}]
  | ${authorListingOrder}[0...$end] {
  ${authorContentPackageAuthorProjection}
}`);

// Shared by the home page and author bio page "Our Voices" carousels.
const authorContentPackageProjection = /* groq */ `
  sectionLabel,
  "featuredAuthorId": featuredAuthor._ref,
  "featuredAuthors": featuredAuthors[]->{
    ${authorContentPackageAuthorProjection}
  }
`;

// Enough of the author's own articles for the featured package (1 hero + 4
// cards) and the first stories page to fill around any manual overrides.
const AUTHOR_BIO_ARTICLES_BUFFER = 12;
const AUTHOR_BIO_EPISODES_BUFFER = 8;

export const AUTHOR_BIO_PAGE_QUERY = defineQuery(
  `*[_type == "person" && slug.current == $slug][0] {
    _id,
    firstName,
    middleName,
    lastName,
    displayNameByline,
    "slug": slug.current,
    headshot {
      asset->{ _id },
      hotspot,
      crop
    },
    shortBio,
    bio,
    "shortBioText": pt::text(shortBio),
    "role": role.role,
    "socialMediaAccounts": socialMediaAccounts[]{ platform, url },
    "latestArticles": *[_type == "article" && defined(slug.current) && ^._id in byline.authors[]._ref] | order(publicationDate desc, _createdAt desc)[0...${AUTHOR_BIO_ARTICLES_BUFFER}] {
      ${articleCardProjection}
    },
    "latestEpisodes": *[
      _type == "article" &&
      defined(slug.current) &&
      articleType in ["video", "podcast"] &&
      (^._id in byline.authors[]._ref || presenter._ref == ^._id || ^._id in guests[]._ref)
    ] | order(publicationDate desc, _createdAt desc)[0...${AUTHOR_BIO_EPISODES_BUFFER}] {
      ${videoFirstEpisodeProjection}
    },
    "homeAuthorPackage": coalesce(
      *[_type == "globalSettings" && _id == "globalSettings"][0],
      *[_type == "globalSettings"][0]
    ).activeHomePage->contentPackages[_type == "authorContentPackage"][0] {
      ${authorContentPackageProjection}
    },
    "latestListItems": *[_type == "article" && defined(slug.current) && ^._id in byline.authors[]._ref] | order(publicationDate desc, _createdAt desc)[0...${AUTHOR_BIO_ARTICLES_BUFFER}] {
      ${articleListItemProjection}
    },
    "articlesTotal": count(*[_type == "article" && defined(slug.current) && ^._id in byline.authors[]._ref]),
    contentPackages[] {
      _key,
      _type,
      internalLabel,
      _type == "authorFeaturedContentPackage" => {
        sectionHeader,
        featuredItem->{${articleCardProjection}},
        "secondaryItems": secondaryItems[]->{${articleCardProjection}}
      },
      _type == "authorSocialQuotesContentPackage" => {
        sectionHeader,
        quotes[] {
          _key,
          quote,
          attribution,
          article->{${articleCardProjection}}
        }
      },
      _type == "authorSocialFeedContentPackage" => {
        sectionHeader,
        postUrls
      },
      _type == "authorMediaContentPackage" => {
        sectionHeader,
        viewAllHref,
        "featuredEpisodes": featuredEpisodes[]->{${videoFirstEpisodeProjection}}
      },
      _type == "authorStoriesContentPackage" => {
        sectionHeader,
        "newsletter": newsletter-> {
          title,
          frequencyLabel,
          slug,
          description,
          "image": coverImage {
            ${heroImageWithLqipProjection}
          }
        }
      },
      _type == "authorContentPackage" => {
        ${authorContentPackageProjection}
      }
    }
  }`,
);

// One stories page for the author bio listing, mirroring
// LATEST_ARTICLES_PAGE_QUERY but scoped to one author's byline ($q must be ""
// or a wildcard-suffixed term, e.g. "iran*").
export const AUTHOR_ARTICLES_PAGE_QUERY = defineQuery(
  `{
    "items": *[
      _type == "article" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      $authorId in byline.authors[]._ref &&
      ($q == "" || title match $q || pt::text(summaryDek) match $q)
    ] | order(publicationDate desc, _createdAt desc)[$offset...$end] {
      ${articleListItemProjection}
    },
    "total": count(*[
      _type == "article" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      $authorId in byline.authors[]._ref &&
      ($q == "" || title match $q || pt::text(summaryDek) match $q)
    ])
  }`,
);

// One stories page for the tag hub listing. Two constants rather than one
// parameterised query because GROQ cannot parameterise sort direction, and
// interpolating it would defeat `defineQuery` typegen.
const tagArticlesFilter = /* groq */ `
  _type == "article" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  $slug in tags[].value &&
  ($q == "" || title match $q || pt::text(summaryDek) match $q)
`;

export const TAG_ARTICLES_PAGE_NEWEST_QUERY = defineQuery(
  `{
    "items": *[${tagArticlesFilter}]
      | order(publicationDate desc, _createdAt desc)[$offset...$end] {
      ${articleListItemProjection}
    },
    "total": count(*[${tagArticlesFilter}])
  }`,
);

export const TAG_ARTICLES_PAGE_OLDEST_QUERY = defineQuery(
  `{
    "items": *[${tagArticlesFilter}]
      | order(publicationDate asc, _createdAt asc)[$offset...$end] {
      ${articleListItemProjection}
    },
    "total": count(*[${tagArticlesFilter}])
  }`,
);

// Stub source for the tag hub's newsletter slot until newsletters are fed into
// Recombee and selected by scenario. Cover art is required because the card
// cannot render without it.
export const STUB_NEWSLETTER_QUERY = defineQuery(
  `*[
    _type == "newsletter" &&
    !(_id in path("drafts.**")) &&
    defined(coverImage)
  ] | order(_id asc)[0] {
    title,
    frequencyLabel,
    slug,
    description,
    "image": coverImage {
      ${heroImageWithLqipProjection}
    }
  }`,
);

export const ARTICLES_QUERY = defineQuery(
  `*[_type == "article" && defined(slug.current)] | order(_createdAt desc) { _id, title, slug }`,
);

export const ARTICLE_QUERY = defineQuery(
  `*[_type == "article" && slug.current == $slug][0] {
    ${fullArticleProjection}
  }`,
);

// The inline-expansion payload for the expandable hub layout: just the body
// and what the paywall decision plus its CTA need. Published only — the
// expansion serves visitors, never previews.
export const ARTICLE_EXPANDED_BODY_QUERY = defineQuery(
  `*[
    _type == "article" &&
    _id == $articleId &&
    !(_id in path("drafts.**")) &&
    defined(slug.current)
  ][0] {
    _id,
    articleType,
    "slug": slug.current,
    "section": select(!(section->hideOnFrontend == true) => section->{ "slug": slug.current }),
    "podcastSeries": podcastSeries->{ "slug": slug.current },
    "accessLevel": accessLevel->{
      title,
      entitlementCode,
      subscriptionLandingPageUrl
    },
    ${articleBodyCopyProjection}
  }`,
);

export const PUBLISHED_SECTIONS_QUERY = defineQuery(
  `*[_type == "section" && !(_id in path("drafts.**"))] | order(title asc) { _id, title }`,
);

/**
 * Episodes belonging to any of a video-first package's series.
 *
 * `references()` is the index-backed narrowing — the same technique
 * `AUTHOR_LATEST_ARTICLES_QUERY` uses. The predicate after it reads as
 * redundant but is not: it pins the match to the two series fields rather than
 * any reference to the series. Without the guard, `_ref in ^.series[]._ref` has
 * the correlated array on the indexable side and so scans every article —
 * 60s+ against 450k of them, even on a page carrying no such package.
 */
const videoFirstAllEpisodesFilter = /* groq */ `
  references(^.series[]._ref) &&
  (podcastSeries._ref in ^.series[]._ref || videoSeries._ref in ^.series[]._ref)
`;

// Add a `_type == "..." => { ... }` branch in contentPackages[] for each integrated block.
export const ACTIVE_HOME_PAGE_QUERY = defineQuery(/* groq */ `coalesce(
    *[_type == "globalSettings" && _id == "globalSettings"][0],
    *[_type == "globalSettings"][0]
  ).activeHomePage->{
    _id,
    internalLabel,
    featuredHeroContentPackage {
      title,
      myFeedUrl { label, href },
      "featuredItem": featuredItem-> {
        ${articleCardProjection},
        relatedContent {
          "relatedArticles": relatedArticles[]-> { ${articleCardProjection} },
          "relatedArchivalArticles": relatedArchivalArticles[]-> { ${articleCardProjection} }
        }
      },
      heroImageOverride { ${heroImageProjection} },
      "secondaryArticles": secondaryArticles[]-> { ${articleCardProjection} },
      "recommendedArticles": recommendedArticles[]-> { ${articleCardProjection} },
      subscriptionCta {
        text,
        ctaButtonText,
        ctaLink,
        image {
          ${sanityImageCardProjection}
        }
      }
    },
    contentPackages[] {
      _key,
      _type,
      internalLabel,
      _type == "featured1UpContentPackage" => {
        featuredItem->{${articleCardProjection}},
        overrideHeroImage { ${heroImageProjection} },
        "relatedStoriesItems": relatedStoriesItems[]->{${articleCardProjection}}
      },
      _type == "topicPackage" => {
        variant,
        sectionHeader,
        "featuredArticle": mainContent.featuredArticle->{${articleCardProjection}},
        "relatedStories": relatedStories[]->{${articleCardProjection}},
        "promotedArticles": additionalContent.promotedArticles[]->{${articleCardSecondaryProjection}},
        "quoteCard": {
          "quote": quoteCard.quote,
          "quoteAuthor": quoteCard.quoteAuthor,
          "article": quoteCard.article->{${articleCardProjection}}
        },
        "videoArticle": videoArticle->{${videoArticleCardProjection}},
        "newsletter": newsletter-> {
          title,
          frequencyLabel,
          slug,
          description,
          "image": coverImage {
            ${heroImageWithLqipProjection}
          }
        }
      },
      _type == "lowDensityContentPackage" => {
        ${lowDensityContentPackageProjection}
      },
      _type == "authorContentPackage" => {
        ${authorContentPackageProjection}
      },
      _type == "fastSlowContentPackage" => {
        "magazineArchives": [
          select(secondaryslot.variant == "magazineArchive" => secondaryslot.magazineArchive->{${magazineArchiveProjection}}),
          select(tertiarySlot.variant == "magazineArchive" => tertiarySlot.magazineArchive->{${magazineArchiveProjection}})
        ][defined(@)],
        "magazineArticles": [
          select(secondaryslot.variant == "article" => secondaryslot.article->{${articleCardProjection}}),
          select(tertiarySlot.variant == "article" => tertiarySlot.article->{${articleCardProjection}})
        ][defined(@)],
        "recommendedArticles": recommendedArticles[]->{${articleCardProjection}},
        "visibleCornerSectionRef": select(!(cornerSection->hideOnFrontend == true) => cornerSection._ref)
      },
      _type == "immersiveFeaturedContentPackage" => {
        packageLabel,
        title,
        description,
        backgroundImage {
          asset->{ _id },
          hotspot,
          crop
        },
        "carouselItems": carouselItems[]->{${articleCardProjection}}
      },
      _type == "standardCardPackage" => {
        sectionHeader,
        featuredItem->{${articleCardProjection}},
        secondaryItems[]->{${articleCardProjection}}
      },
      _type == "stickyAdContentPackage" => {
        sectionHeader,
        "articlesByTopic": filters[${topicVisibleRefFilter}]->{
          ${topicArticleIdsProjection}
        }{
          "articles": *[${topicArticlesByIdsFilter}] | order(publicationDate desc, _createdAt desc)[0...${STICKY_AD_ARTICLES_PER_TOPIC}] {
            publicationDate,
            ${articleCardProjection}
          }
        }
      },
      _type == "adContentPackage" => {
        variant
      },
      _type == "topicListContentPackage" => {
        "topics": topics[${topicVisibleRefFilter}]->{
          ${topicArticleIdsProjection},
          _id,
          title,
          "slug": slug.current,
          ${topicParentProjection}
        }{
          _id,
          title,
          slug,
          parent,
          "articles": *[${topicArticlesByIdsFilter}] | order(publicationDate desc, _createdAt desc)[0...${TOPIC_LIST_ARTICLES_PER_TOPIC}] {
            ${articleCardProjection}
          }
        }
      },
      _type == "highDensityContentPackage" => {
        sectionLabel,
        "legacyFeaturedArticles": featuredArticles[]->{${articleCardProjection}},
        "primarySlot": primarySlot {
          ${highDensitySlotProjection}
        },
        "secondarySlot": secondarySlot {
          ${highDensitySlotProjection}
        },
        "tertiarySlot": tertiarySlot {
          ${highDensitySlotProjection}
        },
        "quaternarySlot": quaternarySlot {
          ${highDensitySlotProjection}
        }
      },
      _type == "highDensityTrendingContentPackage" => {
        sectionLabel,
        articleScenarioId,
        videoScenarioId
      },
      _type == "mostPopularContentPackage" => {
        sectionLabel,
        scenarioId
      },
      _type == "videoFirstContentPackage" => {
        sectionHeader,
        viewAllHref,
        "seriesTabs": series[]-> {
          _id,
          _type,
          title,
          "slug": slug.current,
          coverArt {
            ${heroImageWithLqipProjection}
          },
          "episodes": *[_type == "article" && defined(slug.current) && references(^._id) && (podcastSeries._ref == ^._id || videoSeries._ref == ^._id)] | order(publicationDate desc, _createdAt desc)[0...5] {
            ${videoFirstEpisodeProjection}
          }
        },
        "allTabHeroOverride": allTabHeroEpisode-> {
          ${videoFirstEpisodeProjection}
        },
        "allTabEpisodesOverride": allTabEpisodes[]-> {
          ${videoFirstEpisodeProjection}
        },
        "allEpisodes": *[_type == "article" && defined(slug.current) && ${videoFirstAllEpisodesFilter}] | order(publicationDate desc, _createdAt desc)[0...5] {
          ${videoFirstEpisodeProjection}
        }
      },
      _type == "newsletterContentPackage" => {
        title,
        link,
        "newsletters": newsletters[]-> {
          title,
          "badge": frequencyLabel,
          "newsletterId": slug,
          description,
          "image": coverImage {
            ${heroImageWithLqipProjection}
          }
        }
      }
    }
  }`);

export const ACTIVE_FAQ_PAGE_QUERY = defineQuery(/* groq */ `coalesce(
    *[_type == "globalSettings" && _id == "globalSettings"][0],
    *[_type == "globalSettings"][0]
  ).activeFaqPage->{
    _id,
    internalLabel,
    faqContentPackage {
      title,
      contactCard {
        heading,
        email,
        phone,
        helpCenterLabel,
        helpCenterHref
      },
      items[] {
        _key,
        question,
        answer
      }
    }
  }`);

export const GLOBAL_SETTINGS_QUERY = defineQuery(
  `*[_type == "globalSettings"][0]{
    globalnavigation{
      topLinks[]{ label, href, openInNewTab },
      collapsedCategories[${topicVisibleRefFilter}]->{
        title,
        "slug": slug.current,
        ${topicL2TopicsProjection}
      },
      expandedMenu{
        columns[]{
          slot1{
            ${expandedMenuSlotProjection}
          },
          slot2{
            ${expandedMenuSlotProjection}
          }
        }
      },
      promoLinks[]{
        label,
        href,
        role,
        buttonVariant,
        buttonSize
      }
    },
    footer{
      columns[]{
        _key,
        heading,
        alwaysExpanded,
        links[]{
          _key,
          _type,
          label,
          href,
          openInNewTab,
          image
        },
        cta{ ${footerCtaProjection} }
      },
      newsletterHeading,
      newsletterCta{ ${footerCtaProjection} },
      socialHeading,
      socialLinks[]{ _key, platform, href },
      supportHeading,
      supportCta{ ${footerCtaProjection} },
      legalLinks[]{ _key, label, href, openInNewTab },
      legalLanguage->{ _id, title, body },
      nriLegalLanguage->{ _id, title, body }
    },
    "recommendationsFlag": featureFlags.homePageRecommendations {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    },
    "pdfArticleBundleRecommendations": featureFlags.pdfArticleBundleRecommendations {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    },
    "articlePageStandardAndFastRecommendations": featureFlags.articlePageStandardAndFastRecommendations {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    },
    "userFeedSearchFlag": featureFlags.userFeedSearch {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    },
    "slowArticleYouMayAlsoLike": featureFlags.slowArticleYouMayAlsoLike {
      enableRecombeeRecommendations,
      recombeeArticleScenarioId,
      recombeeVideoScenarioId,
      recombeeScenarioType
    },
    checkoutCountrySettings {
      availableCountries,
      defaultCountry
    }
  }`,
);

export const PDF_BUNDLE_ARTICLE_IDS_QUERY = defineQuery(
  `*[_type == "article" && !(_id in path("drafts.**")) && _id in $ids][]._id`,
);

export const PDF_BUNDLE_ARTICLES_QUERY = defineQuery(
  `*[_type == "article" && !(_id in path("drafts.**")) && _id in $ids]{
    ${fullArticleProjection}
  }`,
);

export const SLACK_SETTINGS_QUERY = defineQuery(/* groq */ `coalesce(
    *[_type == "slackSettings" && _id == "slackSettings"][0],
    *[_type == "slackSettings"][0]
  ){
    enabled,
    workspaceName,
    messageUsername,
    messageIconEmoji,
    defaultChannel{ channelId, channelLabel },
    routes[]{
      stage,
      "sectionId": section._ref,
      channelId,
      channelLabel,
      muted,
      note
    }
  }`);

export const ASSIGNEE_SLACK_QUERY = defineQuery(/* groq */ `
  *[_type == "person" && sanityUserId == $userId][0]{
    "slackHandle": slackHandle,
    "displayName": displayNameByline
  }
`);

export const ASSIGNABLE_USERS_QUERY = defineQuery(/* groq */ `
  *[_type == "person" && defined(sanityUserId) && !(_id in path("drafts.**"))]{
    "sanityUserId": sanityUserId,
    "name": displayNameByline
  } | order(name asc)
`);

export const ARTICLE_SYNC_QUERY = defineQuery(
  `*[_type == "article" && _id == $id][0] { ${articleSyncProjection} }`,
);

export const MAGAZINE_ISSUE_SYNC_QUERY = defineQuery(
  `*[_type == "magazineIssue" && _id == $id][0] {
    _id,
    _createdAt,
    _updatedAt,
    title,
    coverDate,
    volume,
    issueNumber,
    "summaryDek": coverLines,
    "imageUrl": coverImage.image.asset->url,
    "featuredArticleIds": featuredArticles[]._ref
  }`,
);

// Video and podcast series share sharedSeriesFields, so both sync queries
// project the identical shape and feed one mapper (map-series).
export const VIDEO_SERIES_SYNC_QUERY = defineQuery(
  `*[_type == "videoSeries" && _id == $id][0] {
    _id,
    _createdAt,
    _updatedAt,
    title,
    "slug": slug.current,
    "bodyText": description,
    "imageUrl": coverArt.image.asset->url,
    "hosts": hosts[]->{
      _id,
      "name": displayNameByline,
      "slug": slug.current
    },
    launchDate,
    status,
    "topics": topics[]->_id
  }`,
);

export const PODCAST_SERIES_SYNC_QUERY = defineQuery(
  `*[_type == "podcastSeries" && _id == $id][0] {
    _id,
    _createdAt,
    _updatedAt,
    title,
    "slug": slug.current,
    "bodyText": description,
    "imageUrl": coverArt.image.asset->url,
    "hosts": hosts[]->{
      _id,
      "name": displayNameByline,
      "slug": slug.current
    },
    launchDate,
    status,
    "topics": topics[]->_id
  }`,
);

export const PERSON_SYNC_QUERY = defineQuery(
  `*[_type == "person" && _id == $id][0] {
    _id,
    _createdAt,
    _updatedAt,
    "title": displayNameByline,
    "slug": slug.current,
    "summaryDek": pt::text(shortBio),
    "bodyText": pt::text(bio),
    "imageUrl": headshot.asset->url,
    "personRole": role.role
  }`,
);

export const EVENT_SYNC_QUERY = defineQuery(
  `*[_type == "events" && _id == $id][0] {
    _id,
    _createdAt,
    _updatedAt,
    "title": name,
    "summaryDek": subtitle,
    "bodyText": description,
    externalSlug,
    startAt,
    endAt,
    location,
    venue,
    isPublished,
    isPublic
  }`,
);

// Topic and section are simple taxonomy documents with the same projected
// shape (aside from optional topic parent), so both feed one mapper (map-taxonomy).
export const TOPIC_SYNC_QUERY = defineQuery(
  `*[_type == "topic" && _id == $id][0] {
    _id,
    _createdAt,
    _updatedAt,
    title,
    "slug": slug.current,
    "bodyText": description,
    hideOnFrontend,
    ${topicParentProjection}
  }`,
);

export const SECTION_SYNC_QUERY = defineQuery(
  `*[_type == "section" && _id == $id][0] {
    _id,
    _createdAt,
    _updatedAt,
    title,
    "slug": slug.current,
    "bodyText": description,
    hideOnFrontend
  }`,
);

export const FEED_PAGE_SETTINGS_QUERY = defineQuery(
  `*[_type == "globalSettings"][0]{
    "feedPage": activeFeedPage->{
      title,
      subtitle,
      storiesHeading,
      recommendedTopicsHeading,
      recommendedAuthorsHeading,
      recommendedTagsHeading,
      seoMetadata {
        title,
        description,
        noIndex
      }
    },
    "userFeedFlag": featureFlags.userFeedRecommendations {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    },
    "recommendedTopicsFlag": featureFlags.feedRecommendedTopics {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    },
    "recommendedAuthorsFlag": featureFlags.feedRecommendedAuthors {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    },
    "recommendedTagsFlag": featureFlags.feedRecommendedTags {
      enableRecombeeRecommendations,
      recombeeScenarioId,
      recombeeScenarioType
    }
  }`,
);

// One page of the reverse-chronological article list, with optional full-text
// match ($q must be "" or a wildcard-suffixed term, e.g. "iran*"), plus the
// count() total so callers can compute exact pagination.
export const LATEST_ARTICLES_PAGE_QUERY = defineQuery(
  `{
    "items": *[
      _type == "article" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      ($q == "" || title match $q || pt::text(summaryDek) match $q)
    ] | order(publicationDate desc, _createdAt desc)[$offset...$end] {
      ${articleListItemProjection}
    },
    "total": count(*[
      _type == "article" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      ($q == "" || title match $q || pt::text(summaryDek) match $q)
    ])
  }`,
);

export const ARTICLE_LIST_ITEMS_BY_IDS_QUERY = defineQuery(
  `*[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    _id in $ids
  ] {
    ${articleListItemProjection}
  }`,
);

// Shared per-article hydration for Recombee-backed recommendations. Video
// recommendations are article documents too, so the card projection and
// playback fields share one cacheable query shape.
export const RECOMMENDED_ARTICLE_BY_ID_QUERY = defineQuery(
  `*[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    _id == $id
  ][0] {
    ${articleCardProjection},
    featuredVideo {
      url,
      "fileUrl": file.asset->url,
      orientation
    },
    duration
  }`,
);

// The by-ids hydration with a full-text match, kept separate from the plain
// by-ids query so each caller states its intent ($q must be a wildcard-suffixed
// term, e.g. "iran*").
export const ARTICLE_LIST_ITEMS_BY_IDS_MATCHING_QUERY = defineQuery(
  `*[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    _id in $ids &&
    (title match $q || pt::text(summaryDek) match $q)
  ] {
    ${articleListItemProjection}
  }`,
);

// Taxonomy usage across recent articles — the Sanity fallback signal for the
// recommended topics/authors/tags modules when Recombee is disabled.
export const RECENT_ARTICLE_TAXONOMY_QUERY = defineQuery(
  `*[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current)
  ] | order(publicationDate desc, _createdAt desc)[0...$limit] {
    "topicIds": topics[${topicVisibleRefFilter}]._ref,
    "authorIds": byline.authors[]._ref,
    "tags": tags[]{ label, value }
  }`,
);

// Bounds the related-content branches below to roughly the last three years
// instead of scanning the full archive back to 1955 (NR-464 follow-up):
// dateTime() comparisons against a literal are index-backed, unlike the
// count()/`in` filters they're stacked against. All branches already order
// by recency, so this shouldn't change which articles get selected.
// publicationDate isn't required on every article, so fall back to
// _createdAt when it's missing (mirrors the coalesce() pattern report
// queries use for the same reason).
const recentContentFilter = /* groq */ `(
  dateTime(publicationDate) > dateTime($recentCutoff) ||
  (!defined(publicationDate) && dateTime(_createdAt) > dateTime($recentCutoff))
)`;

// Auto-populates the four content packages below Comments on the article
// page from the current article's own Topics -> Tags -> Section, in that
// priority order (NR-464). No editor configuration involved.
export const ARTICLE_CONTENT_PACKAGES_QUERY = defineQuery(
  `{
    "relatedByTopic": *[
      _type == "article" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      _id != $articleId &&
      ${recentContentFilter} &&
      references($topicIds)
    ] | order(publicationDate desc, _createdAt desc)[0...$poolSize] { ${articleCardProjection} },
    "relatedByTag": *[
      _type == "article" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      _id != $articleId &&
      ${recentContentFilter} &&
      count(tags[value in $tags]) > 0
    ] | order(publicationDate desc, _createdAt desc)[0...$poolSize] { ${articleCardProjection} },
    "relatedBySection": *[
      _type == "article" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      _id != $articleId &&
      ${recentContentFilter} &&
      section._ref == $sectionId
    ] | order(publicationDate desc, _createdAt desc)[0...$poolSize] { ${articleCardProjection} },
    "topicGroups": *[_type == "topic" && _id in $topicIds] {
      ${topicArticleIdsProjection},
      _id,
      title,
      "slug": slug.current,
      ${topicParentProjection}
    }{
      _id,
      title,
      slug,
      parent,
      "articles": *[
        ${topicArticlesByIdsFilter} &&
        _id != $articleId &&
        ${recentContentFilter}
      ] | order(publicationDate desc, _createdAt desc)[0...10] { ${articleCardProjection} }
    },
    "latestVideo": *[_type == "article" && articleType == "video" && featuredVideo.orientation == "vertical"] | order(_createdAt desc)[0] { ${videoArticleCardProjection} }
  }`,
);

export const TOPICS_BY_IDS_QUERY = defineQuery(
  `*[_type == "topic" && _id in $ids && (hideOnFrontend != true)] {
    _id,
    title,
    "slug": slug.current,
    description,
    ${topicParentProjection}
  }`,
);

export const PERSONS_BY_IDS_QUERY = defineQuery(
  `*[_type == "person" && _id in $ids] {
    ${authorCardProjection},
    "role": role.role
  }`,
);

export const TAG_LABELS_BY_VALUES_QUERY = defineQuery(
  `*[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    count(tags[value in $values]) > 0
  ][0...100].tags[value in $values] { label, value }`,
);

export const SECTION_HUB_QUERY = defineQuery(`{
  "section": *[
    _type == "section" &&
    slug.current == $slug &&
    hideOnFrontend != true
  ][0] {
    _id,
    title,
    "slug": slug.current,
    description,
    layout,
    logo {
      ${sectionLogoProjection}
    },
    "newsletter": newsletter-> {
      ${sectionNewsletterProjection}
    },
    "curatedHeroArticles": featuredStories[]->{
      ${articleCardProjection}
    },
    "curatedAuthors": featuredAuthors[]->{
      ${authorContentPackageAuthorProjection}
    },
    "latestArticles": ${sectionLatestArticles},
    "latestEpisodes": ${sectionLatestEpisodes}
  }
}`);

/**
 * One page of Our Voices, as bylines only. The window is over the section's
 * articles rather than over author documents — flattening bylines newest-first
 * is what gives "authors by how recently they published here" without a
 * correlated sub-query per author across a 70-year archive.
 *
 * Only refs are projected: a window has to be wide to turn up authors beyond
 * the handful who dominate a section's recent output, and dereferencing full
 * author cards for every byline in that window would fetch the same prolific
 * writers hundreds of times over. The distinct ids are hydrated separately.
 *
 * The hub query intentionally does not embed page zero: the carousel owns
 * paging, so every page arrives through one code path.
 */
export const SECTION_AUTHOR_REFS_QUERY = defineQuery(`{
  "articles": *[${paramSectionArticleFilter}]
    | order(publicationDate desc, _createdAt desc)[$offset...$end] {
      "authorIds": byline.authors[]._ref
    },
  "total": count(*[${paramSectionArticleFilter}])
}`);

/** Hydrates the distinct ids from a byline window into author cards. */
export const SECTION_AUTHORS_BY_IDS_QUERY = defineQuery(`*[
  _type == "person" &&
  _id in $ids
] {
  ${authorContentPackageAuthorProjection}
}`);

// One stories page for the section listing, mirroring AUTHOR_ARTICLES_PAGE_QUERY
// ($q must be "" or a wildcard-suffixed term, e.g. "iran*"). Two constants
// rather than one parameterised query because GROQ cannot parameterise sort
// direction, and interpolating it would defeat `defineQuery` typegen.
export const SECTION_ARTICLES_PAGE_QUERY = defineQuery(`{
  "items": *[${sectionArticlesSearchFilter}]
    | order(publicationDate desc, _createdAt desc)[$offset...$end] {
    ${articleExpandableListItemProjection}
  },
  "total": count(*[${sectionArticlesSearchFilter}])
}`);

export const SECTION_ARTICLES_PAGE_OLDEST_QUERY = defineQuery(`{
  "items": *[${sectionArticlesSearchFilter}]
    | order(publicationDate asc, _createdAt asc)[$offset...$end] {
    ${articleExpandableListItemProjection}
  },
  "total": count(*[${sectionArticlesSearchFilter}])
}`);

// The subject may be an L1 or one of its L2s; both carry the full entry
// projection so the page renders whichever is selected without re-querying.
export const TOPIC_HUB_QUERY = defineQuery(`{
  // Resolved once here so the article filter below is a plain set membership.
  // A sibling attribute cannot be referenced from within the same projection,
  // hence the chained projection rather than one flat object.
  "topicIds": *[
    _type == "topic" &&
    slug.current == $slug &&
    (hideOnFrontend != true)
  ][0] {
    "ids": [_id] + *[_type == "topic" && parent._ref == ^._id]._id
  }.ids
} {
  "topic": *[
    _type == "topic" &&
    slug.current == $slug &&
    (hideOnFrontend != true)
  ][0] {
    ${topicHubEntryProjection},
    presentation,
    "newsletter": select(!defined(parent) => newsletter-> { slug }),
    "parent": select(!(parent->hideOnFrontend == true) => parent-> {
      ${topicHubEntryProjection},
      ${topicHubL2TopicsProjection}
    }),
    ${topicHubL2TopicsProjection},
    "featuredStories": featuredStories[]-> {
      ${articleCardProjection}
    },
    newsletterPackage {
      title,
      link,
      "newsletters": newsletters[]-> {
        title,
        "badge": frequencyLabel,
        "newsletterId": slug,
        description,
        "image": coverImage {
          ${heroImageWithLqipProjection}
        }
      }
    }
  },
  "latestStories": *[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    references(^.topicIds)
  ] | order(publicationDate desc, _createdAt desc)[0...8] {
    ${articleCardProjection}
  },
  "trendingFlag": coalesce(
    *[_type == "globalSettings" && _id == "globalSettings"][0],
    *[_type == "globalSettings"][0]
  ).featureFlags.nonAuthorHubPageRecommendations {
    enableRecombeeRecommendations,
    recombeeScenarioId,
    recombeeScenarioType
  }
}`);

// Matches the hero pool's reach: an L1 lists its own and its L2s' articles,
// an L2 lists only its own. `topicIds` is resolved once in the outer
// projection — inlining the L2 lookup here would re-run it per article and
// time the query out on a large dataset.
const topicArticlesFilter = /* groq */ `
  _type == "article" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  references(^.topicIds) &&
  ($q == "" || title match $q || pt::text(summaryDek) match $q)
`;

const topicIdsProjection = /* groq */ `{
  "topicIds": [$topicId] + *[_type == "topic" && parent._ref == $topicId]._id
}`;

// GROQ cannot take the sort direction as a parameter, so the two orderings are
// separate queries over one shared filter rather than one query with a
// computed sort key.
export const TOPIC_ARTICLES_PAGE_QUERY = defineQuery(
  `${topicIdsProjection} {
    "items": *[${topicArticlesFilter}]
      | order(publicationDate desc, _createdAt desc)[$offset...$end] {
      ${articleExpandableListItemProjection}
    },
    "total": count(*[${topicArticlesFilter}])
  }`,
);

export const TOPIC_ARTICLES_PAGE_OLDEST_QUERY = defineQuery(
  `${topicIdsProjection} {
    "items": *[${topicArticlesFilter}]
      | order(publicationDate asc, _createdAt asc)[$offset...$end] {
      ${articleExpandableListItemProjection}
    },
    "total": count(*[${topicArticlesFilter}])
  }`,
);

export const TOPIC_TRENDING_ARTICLES_QUERY = defineQuery(
  `*[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    _id in $ids
  ] {
    ${articleCardProjection}
  }`,
);

// Exact match against tags[].value — only reliable for tags saved after
// SharedTagsInput started slugifying new tag values (see shared-tags-input.tsx).
export const TAG_HUB_QUERY = defineQuery(`{
  "tagLabel": *[
    _type == "article" &&
    !(_id in path("drafts.**")) &&
    $slug in tags[].value
  ][0].tags[value == $slug][0].label
}`);

export const MAGAZINE_ISSUE_HUB_QUERY = defineQuery(`{
  "issue": *[
    _type == "magazineIssue" &&
    slug.current == $slug
  ][0] {
    _id,
    title
  }
}`);

export const SUBSCRIPTION_LANDING_PAGE_QUERY = defineQuery(/* groq */ `
  *[_type == "subscriptionLandingPage" && slug.current == $slug][0] {
    seoMetadata {
      title,
      description,
      noIndex
    },
    "daisyChainId": checkoutDaisyChain._ref,
    "offers": subscriptionPlans[defined(recurlyId)] {
      "planCode": recurlyId,
      couponCode,
      "displayName": title,
      benefits[],
      planType,
      "requiresShipping": isPhysicalGood
    },
    contentPackages[] {
      _key,
      _type,
      _type == "valuePropThreeUpContentPackage" => {
        label,
        items[] {
          _key,
          text,
          image {
            ${sanityImageCardProjection}
          }
        }
      }
    },
    lowDensityContentPackages[] {
      _key,
      ${lowDensityContentPackageProjection}
    }
  }
`);

const checkoutDaisyChainPlanProjection = /* groq */ `
  title,
  planType,
  "planCode": recurlyId,
  couponCode,
  badge,
  benefits[],
  "requiresShipping": isPhysicalGood
`;

export const CHECKOUT_DAISY_CHAIN_BY_ID_QUERY = defineQuery(/* groq */ `
  *[_type == "checkoutDaisyChain" && _id == $id][0] {
    _id,
    upsellPlans[] {
      basePlanRecurlyId,
      plan { ${checkoutDaisyChainPlanProjection} }
    },
    giftPlan { ${checkoutDaisyChainPlanProjection} },
    shareCouponCode,
    donationConfiguration->{
      _id,
      title,
      donationItemCode,
      minimum,
      maximum,
      threshold,
      giftItemCodes,
      "giftImage": giftImage {
        alt,
        "url": image.asset->url
      }
    },
    "newsletters": newsletters[]->{
      _id,
      title,
      "newsletterId": slug,
      frequencyLabel,
      description,
      "image": coverImage.image.asset->{ url },
      "alt": coverImage.alt
    }
  }
`);

export const DONATION_CONFIGURATION_BY_ID_QUERY = defineQuery(/* groq */ `
  *[_type == "donationConfiguration" && _id == $id][0] {
    _id,
    title,
    donationItemCode,
    minimum,
    maximum,
    threshold,
    giftItemCodes
  }
`);

export const CHECKOUT_DAISY_CHAIN_SHARE_FREE_ACCESS_QUERY =
  defineQuery(/* groq */ `
  *[_type == "checkoutDaisyChain" && _id == $id][0] {
    shareFreeAccessTitle,
    shareFreeAccessEmailTitle,
    "returnPageSlug": shareFreeAccessReturnPage->slug.current
  }
`);

export const SUBSCRIPTION_PLAN_BY_CODE_QUERY = defineQuery(/* groq */ `
  *[_type == "subscriptionLandingPage"].subscriptionPlans[recurlyId == $planCode][0] {
    "displayName": title,
    benefits[],
    couponCode
  }
`);

export const ACCOUNT_DASHBOARD_QUERY = defineQuery(
  `*[_type == "accountDashboard"][0]{
    "promoBanner": promoBanner[enabled == true]{
      headline,
      subtitle,
      ctaLabel,
      ctaLink,
      backgroundColor,
      audience,
      "accessLevel": accessLevel->{
        _id,
        title,
        entitlementCode
      }
    }
  }`,
);
