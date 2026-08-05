import {
  SECTION_EPISODES_LIMIT,
  SECTION_HERO_BUFFER,
} from "../lib/section/section-hub-limits";
import { articleCardProjection } from "./article-card";
import { heroImageWithLqipProjection } from "./hero-image";
import { videoFirstEpisodeProjection } from "./video-first-episode";

// TypeGen extracts these statically, so every fragment has to be a plain
// string const — a function taking the section match as a parameter reads
// better but leaves the extractor unable to resolve the binding.

/**
 * Articles that count towards a section hub, matched from inside the section
 * document's own projection. Compares `section._ref` rather than joining
 * through to the slug.
 */
export const ownSectionArticleFilter = /* groq */ `
  _type == "article" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  section._ref == ^._id
`;

/** The same set, for top-level queries parameterised by `$sectionId`. */
export const paramSectionArticleFilter = /* groq */ `
  _type == "article" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  section._ref == $sectionId
`;

/** The wordmark's own pixel size; scaling it to a fixed box would distort it. */
export const sectionLogoProjection = /* groq */ `
  alt,
  "url": asset->url,
  "dimensions": asset->metadata.dimensions
`;

export const sectionNewsletterProjection = /* groq */ `
  title,
  frequencyLabel,
  slug,
  description,
  "image": coverImage {
    ${heroImageWithLqipProjection}
  }
`;

export const sectionLatestArticles = /* groq */ `
  *[${ownSectionArticleFilter}]
    | order(publicationDate desc, _createdAt desc)[0...${SECTION_HERO_BUFFER}] {
      ${articleCardProjection}
    }
`;

export const sectionLatestEpisodes = /* groq */ `
  *[${ownSectionArticleFilter} && articleType in ["video", "podcast"]]
    | order(publicationDate desc, _createdAt desc)[0...${SECTION_EPISODES_LIMIT}] {
      ${videoFirstEpisodeProjection}
    }
`;

/** Mirrors the author listing's search contract: `$q` is "" or `term*`. */
export const sectionArticlesSearchFilter = /* groq */ `
  ${paramSectionArticleFilter} &&
  ($q == "" || title match $q || pt::text(summaryDek) match $q)
`;
