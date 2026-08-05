// Drops nulls and empty strings from a projected set (broken refs, blank tags).
export const compact = (values: readonly (string | null)[] | null): string[] =>
  (values ?? []).filter(
    (value): value is string => value !== null && value.length > 0,
  );

// Sanity booleans are tri-state (true | false | undefined); collapse to a real
// boolean so scenarios can filter on the property without a "missing" case.
export const orFalse = (value: boolean | null): boolean => value === true;
