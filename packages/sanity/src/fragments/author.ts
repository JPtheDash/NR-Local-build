export const authorBylineProjection = /* groq */ `
  _id,
  firstName,
  middleName,
  lastName,
  displayNameByline,
  "slug": slug.current
`;

export const authorProjection = /* groq */ `
  ${authorBylineProjection},
  headshot
`;

export const authorCardProjection = /* groq */ `
  ${authorBylineProjection},
  headshot {
    asset->{ _id },
    hotspot,
    crop
  }
`;

export const articleBylineProjection = /* groq */ `
  byline {
    "authors": authors[]-> {
      ${authorProjection}
    }
  }
`;

export const articleBylineSecondaryProjection = /* groq */ `
  byline {
    "authors": authors[]-> {
      ${authorBylineProjection}
    }
  }
`;
