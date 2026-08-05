export const imageGalleryItemImageProjection = /* groq */ `
  ...,
  hotspot,
  crop,
  "dimensions": asset->metadata.dimensions,
  "lqip": asset->metadata.lqip
`;

export const imageGalleryItemProjection = /* groq */ `
  ...,
  image {
    ${imageGalleryItemImageProjection}
  }
`;
