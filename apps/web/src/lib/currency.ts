export const formatCents = (cents: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);

export const computeDiscountPercent = (
  subtotalCents: number,
  totalCents: number,
  taxCents: number | null,
): number | null => {
  if (subtotalCents <= 0) {
    return null;
  }
  const discountCents = subtotalCents - totalCents + (taxCents ?? 0);
  if (discountCents <= 0) {
    return null;
  }
  return Math.round((discountCents / subtotalCents) * 100);
};
