export const buildAuthorPath = (
  slug: string | null | undefined,
): string | null => {
  const trimmed = slug?.trim();
  return trimmed ? `/authors/${trimmed}` : null;
};
