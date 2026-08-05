/** Highest-frequency values first, excluding what the user already follows. */
export function rankByFrequency(
  values: readonly string[],
  exclude: ReadonlySet<string>,
  limit: number,
): string[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (!exclude.has(value)) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return [...counts]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([value]) => value);
}
