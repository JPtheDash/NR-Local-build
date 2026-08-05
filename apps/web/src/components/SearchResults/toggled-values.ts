// Diffs a full next-selection array against the current one so a single
// multi-select onChange can be replayed as one-at-a-time `refine()` calls.
export function toggledValues(current: string[], next: string[]): string[] {
  return [...new Set(current).symmetricDifference(new Set(next))];
}
