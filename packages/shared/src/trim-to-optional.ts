export const trimToOptional = (
  value: string | null | undefined,
): string | undefined => {
  const trimmed = value?.trim();

  return trimmed != null && trimmed.length > 0 ? trimmed : undefined;
};
