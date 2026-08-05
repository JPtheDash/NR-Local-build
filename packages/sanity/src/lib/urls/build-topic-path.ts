export const buildTopicPath = (
  slug: string | null | undefined,
): string | null => {
  const trimmed = slug?.trim();
  return trimmed ? `/topics/${trimmed}` : null;
};
