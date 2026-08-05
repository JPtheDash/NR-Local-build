import { DONATION_CONFIGURATION_BY_ID_QUERY } from "@nr/sanity/queries";

import { dollarsToCents } from "@/lib/donate/constants";
import { getSyncClient } from "@/sanity/sync-client";

export type DonationConfiguration = {
  id: string;
  donationItemCode: string;
  minimumCents: number;
  maximumCents: number;
  thresholdCents: number | null;
  giftItemCodes: string[];
};

function nonEmptyString(value: string | null | undefined): string | null {
  return value != null && value.trim().length > 0 ? value : null;
}

function positiveNumber(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

/**
 * Loads a published donation configuration by Sanity document id.
 * Returns null when the document is missing or missing required fields.
 */
export async function getDonationConfiguration(
  id: string,
): Promise<DonationConfiguration | null> {
  const result = await getSyncClient().fetch(
    DONATION_CONFIGURATION_BY_ID_QUERY,
    {
      id,
    },
  );

  const donationItemCode = nonEmptyString(result?.donationItemCode);
  const minimum = positiveNumber(result?.minimum);
  const maximum = positiveNumber(result?.maximum);

  if (
    result?._id == null ||
    donationItemCode == null ||
    minimum == null ||
    maximum == null ||
    maximum < minimum
  ) {
    return null;
  }

  const threshold = positiveNumber(result.threshold);
  const giftItemCodes = (result.giftItemCodes ?? [])
    .map((code) => nonEmptyString(code))
    .filter((code): code is string => code != null);

  return {
    id: result._id,
    donationItemCode,
    minimumCents: dollarsToCents(minimum),
    maximumCents: dollarsToCents(maximum),
    thresholdCents: threshold == null ? null : dollarsToCents(threshold),
    giftItemCodes,
  };
}
