import { articleCardProjection } from "./article-card";
import { heroImageProjection, sanityImageCardProjection } from "./hero-image";
import { imageGalleryItemProjection } from "./image-gallery";
import {
  paywallBannerCreateAccountProjection,
  paywallBannerVariantProjection,
} from "./paywall-banner";
import { topicVisibleRefFilter } from "./topic-projection";

// The body with every embed block expanded, shared by the full-article
// surfaces and the inline-expansion query so their block shapes cannot drift.
export const articleBodyCopyProjection = /* groq */ `bodyCopy[] {
    ...,
    _type == "pdfEmbed" => {
      ...,
      "fileUrl": file.asset->url,
      "fileName": file.asset->originalFilename
    },
    _type == "videoEmbed" => {
      ...,
      "fileUrl": file.asset->url
    },
    _type == "inlineImage" => {
      ...,
      image { ${sanityImageCardProjection} }
    },
    _type == "imageGallery" => {
      ...,
      images[] {
        ${imageGalleryItemProjection}
      }
    }
  }`;

// Full article fields including the body, shared by surfaces that render an
// entire article (the pdf bundle renderer; eventually the article page).
export const fullArticleProjection = /* groq */ `
  _id,
  articleType,
  articleTemplate,
  heroStyle,
  title,
  "slug": slug.current,
  heroImage {
    ${heroImageProjection}
  },
  "heroImageUrl": heroImage.image.asset->url,
  "heroImageCaption": heroImage.caption,
  featuredVideo {
    url,
    "fileUrl": file.asset->url,
    orientation
  },
  publicationDate,
  readingTime,
  isArchivalContent,
  "accessLevel": accessLevel->{
    title,
    entitlementCode,
    subscriptionLandingPageUrl,
    "paywallBanner": paywallBanner->{
      title,
      zeroArticlesLeft{ ${paywallBannerVariantProjection} },
      createAccount{ ${paywallBannerCreateAccountProjection} }
    }
  },
  "authors": byline.authors[]->{
    _id,
    displayNameByline,
    firstName,
    middleName,
    lastName,
    "slug": slug.current,
    headshot,
    shortBio
  },
  "customByline": byline.customByline,
  "summaryDek": pt::text(summaryDek),
  "mobileSummaryDek": pt::text(mobileSummaryDek),
  "extendedDek": pt::text(extendedDek),
  whyThisMatters[] {
    ...,
  },
  "topics": topics[${topicVisibleRefFilter}]->{ _id, title, "slug": slug.current, "parentSlug": parent->slug.current },
  "tags": tags[]{ label, value },
  "section": select(!(section->hideOnFrontend == true) => section->{ _id, title, "slug": slug.current }),
  "podcastSeries": podcastSeries->{ title, "slug": slug.current },
  seoMetadata {
    noIndex,
    title,
    description,
    "ogImageUrl": ogImage.asset->url
  },
  "pdfDownloadUrl": pdfDownload.asset->url,
  "pdfDownloadFileName": pdfDownload.asset->originalFilename,
  "simplecastEpisodeId": simplecastPodcast.simplecastEpisodeId,
  "simplecastMp3Url": simplecastPodcast.simplecastMp3Url,
  ${articleBodyCopyProjection},
  "magazineIssue": magazineIssue->{
    title,
    "slug": slug.current,
    coverImage {
      ${heroImageProjection}
    }
  },
  relatedContent {
    "relatedArticles": relatedArticles[]-> { ${articleCardProjection} }
  }
`;
