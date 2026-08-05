/**
 * Word-boundary truncation with a real ellipsis, so the inline Expand control
 * always stays visible — a CSS line clamp would clip it with the text.
 */
export const EXCERPT_CHAR_BUDGET = 300;

export const truncateExcerpt = (
  text: string,
  budget: number = EXCERPT_CHAR_BUDGET,
): string => {
  const trimmed = text.trim();
  if (trimmed.length <= budget) {
    return trimmed;
  }

  const slice = trimmed.slice(0, budget + 1);
  const lastSpace = slice.lastIndexOf(" ");
  return `${slice.slice(0, lastSpace > 0 ? lastSpace : budget).trimEnd()}…`;
};
