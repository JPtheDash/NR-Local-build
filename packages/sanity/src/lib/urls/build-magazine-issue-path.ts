export const buildMagazineIssuePath = (
  slug: string | null | undefined,
): string | null => {
  const trimmed = slug?.trim();
  return trimmed ? `/magazine/${trimmed}` : null;
};
