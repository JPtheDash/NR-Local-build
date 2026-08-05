export const flatMapDefined = <T, U>(
  items: readonly (T | null | undefined)[] | null | undefined,
  mapItem: (item: T) => U | null | undefined,
): U[] => {
  if (items == null) {
    return [];
  }

  return items.flatMap((item) => {
    if (item == null) {
      return [];
    }

    const mapped = mapItem(item);
    return mapped == null ? [] : [mapped];
  });
};
