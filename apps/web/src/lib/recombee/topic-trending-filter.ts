/**
 * Recombee articles carry `topics` as a set of Sanity topic ids, so scoping
 * trending to one hub is a membership test on that set. The id is quoted into
 * ReQL, so it is escaped rather than interpolated raw.
 */
export const buildTopicTrendingFilter = (topicId: string): string => {
  const escaped = topicId
    .replaceAll("\\", String.raw`\\`)
    .replaceAll('"', String.raw`\"`);

  return `"${escaped}" in 'topics'`;
};
