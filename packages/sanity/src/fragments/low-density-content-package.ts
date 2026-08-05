import { authorCardProjection } from "./author";
import { sanityImageCardProjection } from "./hero-image";
import { sectionVisibleRefFilter } from "./section-projection";
import { topicVisibleRefFilter } from "./topic-projection";
import { videoArticleCardProjection } from "./video-article-card";

// Each variant stores its selections in its own field; `featuredItems` is the
// pre-variant field kept as a fallback so packages authored before the split
// still resolve. The image & text variant authors its items inline rather than
// by reference, so it projects separately.
export const lowDensityContentPackageProjection = /* groq */ `
  packageVariant,
  sectionLabel,
  imageTextItems[] {
    _key,
    text,
    image {
      ${sanityImageCardProjection}
    }
  },
  "featuredItems": select(
    packageVariant == "magazineCards" => coalesce(featuredArticles, featuredItems),
    packageVariant == "mediaCard" => coalesce(featuredVideoArticles, featuredItems),
    packageVariant == "authorCards" => coalesce(featuredAuthors, featuredItems),
    featuredItems
  )[]->{
    _type,
    _type == "article" => {${videoArticleCardProjection}},
    _type == "person" => {${authorCardProjection}}
  },
  "visibleSectionRefs": filters.sections[${sectionVisibleRefFilter}]._ref,
  "visibleTopicRefs": filters.topics[${topicVisibleRefFilter}]._ref,
  "taxonomyTagValues": filters.taxonomyTags[].value
`;
