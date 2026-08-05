/** Convert a dollar amount from Sanity into integer cents. */
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

export function isValidDonationAmountCents(
  amountCents: number,
  minimumCents: number,
  maximumCents: number,
): boolean {
  return (
    Number.isInteger(amountCents) &&
    amountCents >= minimumCents &&
    amountCents <= maximumCents
  );
}

export function isBookEligibleDonation(
  amountCents: number,
  thresholdCents: number | null | undefined,
): boolean {
  return thresholdCents != null && amountCents >= thresholdCents;
}
