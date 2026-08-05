import {
  articleBylineProjection,
  articleBylineSecondaryProjection,
} from "./author";
import { heroImageProjection } from "./hero-image";
import { topicVisibleRefFilter } from "./topic-projection";

// Shared article fields for content packages that render article cards.
export const articleCardProjection = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  articleType,
  "section": section->{ "slug": slug.current },
  "podcastSeries": podcastSeries->{ "slug": slug.current },
  summaryDek,
  mobileSummaryDek,
  heroImage {
    ${heroImageProjection}
  },
  ${articleBylineProjection},
  "topics": topics[${topicVisibleRefFilter}]-> { title }
`;

// Thumbnail links listed on an author card. buildArticlePath needs
// articleType/section/podcastSeries, or every link resolves to null.
export const authorCardArticleProjection = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  articleType,
  "section": section->{ "slug": slug.current },
  "podcastSeries": podcastSeries->{ "slug": slug.current },
  heroImage {
    ${heroImageProjection}
  }
`;

// Projection for articles used as magazine archive covers — needs publicationDate for issueDate display.
export const magazineArchiveProjection = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  articleType,
  "section": section->{ "slug": slug.current },
  "podcastSeries": podcastSeries->{ "slug": slug.current },
  publicationDate,
  heroImage {
    ${heroImageProjection}
  }
`;

export const articleCardSecondaryProjection = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  articleType,
  "section": section->{ "slug": slug.current },
  "podcastSeries": podcastSeries->{ "slug": slug.current },
  ${articleBylineSecondaryProjection},
  "topics": topics[${topicVisibleRefFilter}]-> { title, "slug": slug.current, "parentSlug": parent->slug.current }
`;
