export const buildSectionPath = (
  slug: string | null | undefined,
): string | null => {
  const trimmed = slug?.trim();
  return trimmed ? `/${trimmed}` : null;
};
