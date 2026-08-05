export const getHeadingAnchorId = (blockKey: string | undefined): string =>
  blockKey ? `heading-${blockKey}` : "";
