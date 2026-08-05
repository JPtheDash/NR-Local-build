import { errors as recurlyErrors } from "recurly";

import type { CheckoutSessionKindClaims } from "@/lib/checkout-session";
import type { CheckoutSessionRequest } from "@/lib/checkout/session-schemas";
import type { DonationConfiguration } from "@/lib/donate/configuration";
import { getDonationConfiguration } from "@/lib/donate/configuration";
import { isValidDonationAmountCents } from "@/lib/donate/constants";
import { getRecurlyClient, recurlyCodeId } from "@/lib/recurly/client";

type DonateSessionRequest = Extract<CheckoutSessionRequest, { kind: "donate" }>;

export function buildDonateSessionClaims(
  input: DonateSessionRequest,
  config: DonationConfiguration,
): Extract<CheckoutSessionKindClaims, { kind: "donate" }> & { ref?: string } {
  return {
    kind: input.kind,
    donationConfigurationId: config.id,
    donationItemCode: config.donationItemCode,
    amountCents: input.amountCents,
    ...(config.thresholdCents == null
      ? {}
      : { thresholdCents: config.thresholdCents }),
    ...(config.giftItemCodes.length === 0
      ? {}
      : { giftItemCodes: config.giftItemCodes }),
    ...(input.ref == null ? {} : { ref: input.ref }),
  };
}

export type DonateSessionValidation =
  | { status: "valid"; config: DonationConfiguration }
  | {
      status: "invalid";
      code: "NOT_FOUND" | "VALIDATION_ERROR";
      message: string;
    };

export async function validateDonateSessionInput(
  input: DonateSessionRequest,
  messages: {
    invalidAmount: string;
    notFound: string;
  },
): Promise<DonateSessionValidation> {
  const config = await getDonationConfiguration(input.donationConfigurationId);
  if (config == null) {
    return {
      status: "invalid",
      code: "NOT_FOUND",
      message: messages.notFound,
    };
  }

  if (
    !isValidDonationAmountCents(
      input.amountCents,
      config.minimumCents,
      config.maximumCents,
    )
  ) {
    return {
      status: "invalid",
      code: "VALIDATION_ERROR",
      message: messages.invalidAmount,
    };
  }

  try {
    const item = await getRecurlyClient().getItem(
      recurlyCodeId(config.donationItemCode),
    );
    if (item.state !== "active") {
      return {
        status: "invalid",
        code: "NOT_FOUND",
        message: messages.notFound,
      };
    }
    return { status: "valid", config };
  } catch (error: unknown) {
    if (error instanceof recurlyErrors.NotFoundError) {
      return {
        status: "invalid",
        code: "NOT_FOUND",
        message: messages.notFound,
      };
    }
    throw error;
  }
}
