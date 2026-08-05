export const sanityImageLqipProjection = /* groq */ `
  ...,
  hotspot,
  crop,
  "lqip": asset->metadata.lqip
`;

export const sanityImageCardProjection = /* groq */ `
  ...,
  hotspot,
  crop,
  "dimensions": asset->metadata.dimensions,
  "lqip": asset->metadata.lqip
`;

export const heroImageWithLqipProjection = /* groq */ `
  alt,
  image {
    ${sanityImageLqipProjection}
  }
`;

export const heroImageProjection = /* groq */ `
  alt,
  image {
    ${sanityImageCardProjection}
  }
`;
