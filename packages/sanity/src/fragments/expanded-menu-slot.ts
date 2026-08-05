import { articleCardSecondaryProjection } from "./article-card";
import { heroImageProjection } from "./hero-image";
import { topicVisibleRefFilter } from "./topic-projection";

export const expandedMenuSlotProjection = /* groq */ `
  slotType,
  label,
  topics[${topicVisibleRefFilter}]->{
    title,
    "slug": slug.current,
    "parentSlug": parent->slug.current
  },
  authors[]->{
    _id,
    firstName,
    middleName,
    lastName,
    displayNameByline,
    slug,
    headshot
  },
  largeLinks[]{
    _type,
    label,
    href,
    openInNewTab,
    image
  },
  textLinks[]{ label, href, openInNewTab },
  image,
  articles[]->{
    ${articleCardSecondaryProjection},
    heroImage {
      ${heroImageProjection}
    }
  },
  magazineIssue->{
    title,
    coverDate,
    coverLines,
    coverImage {
      ${heroImageProjection}
    }
  }
`;
