const DEFAULT_MAX_LENGTH = 96;

// Collapsing non-alphanumeric runs to a single hyphen means at most one
// leading/trailing hyphen can remain, so a plain slice avoids the
// backtracking-prone /^-+|-+$/ pattern.
export const slugify = (
  input: string,
  maxLength = DEFAULT_MAX_LENGTH,
): string => {
  const collapsed = input
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, "-");
  const start = collapsed.startsWith("-") ? 1 : 0;
  const end = collapsed.endsWith("-") ? collapsed.length - 1 : collapsed.length;
  return collapsed.slice(start, end).slice(0, maxLength);
};
