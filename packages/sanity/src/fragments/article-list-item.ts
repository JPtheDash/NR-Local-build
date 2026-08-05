import { articleBylineProjection } from "./author";
import { heroImageProjection } from "./hero-image";
import { topicVisibleRefFilter } from "./topic-projection";

// Shared article fields for search/list views (My Feed, The Latest, Saved
// Articles) — dek is flattened to plain text for single-line list rendering.
export const articleListItemProjection = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  articleType,
  "section": section->{ "slug": slug.current },
  "podcastSeries": podcastSeries->{ "slug": slug.current },
  "dek": pt::text(summaryDek),
  publicationDate,
  heroImage {
    ${heroImageProjection}
  },
  ${articleBylineProjection},
  "topics": topics[${topicVisibleRefFilter}]-> { title }
`;

// The section/topic listing rows, which the expandable hub layout also
// renders: a body-lead preview capped at the public teaser surface, the
// access level driving the paid eyebrow, and whether there is a body to
// expand at all (video/podcast articles may have none).
export const articleExpandableListItemProjection = /* groq */ `
  ${articleListItemProjection},
  "excerpt": pt::text(bodyCopy[
    _type == "block" &&
    !defined(listItem) &&
    style in ["normal", "dropcap"]
  ][0...2]),
  "accessLevelTitle": accessLevel->title,
  "hasBody": count(bodyCopy[_type == "block"]) > 0
`;
