import { getT, initServerI18next } from "next-i18next/server";
import type { BillingInfo, BillingInfoCreate } from "recurly";
import { z } from "zod";

import type { FormattedAddress } from "@/lib/address/map-address";
import { mapAddress } from "@/lib/address/map-address";
import { resolveLiveSubscription } from "@/lib/account/primary-subscription";
import { getSubscriptionBillingInfo } from "@/lib/billing/payment-methods";
import { subscribeShippingSchema } from "@/lib/checkout/subscribe-shipping-schema";
import i18nConfig from "@/lib/i18n/config";
import type { RecurlyMutateOptions } from "@/lib/recurly/client";
import {
  getIdempotencyKeyHeaders,
  getRecurlyClient,
  isRecurlyConfigured,
} from "@/lib/recurly/client";
import type { ErrorCode } from "@/lib/recurly/errors";
import { mapRecurlyError } from "@/lib/recurly/errors";
import { getRecurlyAccountId } from "../identity";

initServerI18next(i18nConfig);

export const updateBillingAddressSchema = z.object({
  address: subscribeShippingSchema,
  idempotencyKey: z.string().min(1),
});

export type UpdateBillingAddressRequest = z.infer<
  typeof updateBillingAddressSchema
>;

export type UpdateBillingAddressSuccess = Readonly<{
  billingAddress: FormattedAddress;
}>;

export type UpdateBillingAddressResult =
  | { ok: true; response: UpdateBillingAddressSuccess }
  | {
      ok: false;
      code: ErrorCode | "NOT_CONFIGURED";
      message: string;
      httpStatus: number;
      details?: Record<string, unknown>;
    };

// The generated Recurly types omit the per-request options argument, which is
// how idempotency keys are sent.
type UpdateABillingInfoWithOptions = (
  accountId: string,
  billingInfoId: string,
  body: BillingInfoCreate,
  options?: { headers?: Record<string, string> },
) => Promise<BillingInfo>;

/**
 * Recurly keeps the cardholder name on the billing info itself, so only the
 * postal fields belong to the nested address.
 */
function mapAddressInputToBillingInfo(
  address: UpdateBillingAddressRequest["address"],
): BillingInfoCreate {
  return {
    firstName: address.firstName,
    lastName: address.lastName,
    ...(address.company == null ? {} : { company: address.company }),
    address: {
      street1: address.addressLine1,
      city: address.city,
      region: address.state,
      postalCode: address.postalCode,
      country: address.country,
      ...(address.addressLine2 == null
        ? {}
        : { street2: address.addressLine2 }),
    },
  };
}

async function updateABillingInfo(
  accountId: string,
  billingInfoId: string,
  body: BillingInfoCreate,
  options: RecurlyMutateOptions,
): Promise<BillingInfo> {
  const client = getRecurlyClient();
  const updateWithOptions: UpdateABillingInfoWithOptions =
    client.updateABillingInfo.bind(client);
  return updateWithOptions(
    accountId,
    billingInfoId,
    body,
    getIdempotencyKeyHeaders(options),
  );
}

export async function updateBillingAddress(
  clerkUserId: string,
  subscriptionId: string,
  input: UpdateBillingAddressRequest,
): Promise<UpdateBillingAddressResult> {
  const { t } = await getT("manage-subscription", { lng: "en" });

  if (!isRecurlyConfigured()) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
      httpStatus: 503,
    };
  }

  const accountId = await getRecurlyAccountId(clerkUserId);

  if (accountId == null) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: t("errors.accountNotFound"),
      httpStatus: 404,
    };
  }

  const subscription = await resolveLiveSubscription(accountId, subscriptionId);
  if (subscription == null) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: t("errors.subscriptionNotFound"),
      httpStatus: 404,
    };
  }

  const currentBillingInfo = await getSubscriptionBillingInfo(
    accountId,
    subscription,
  );
  if (currentBillingInfo?.id == null) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: t("errors.billingInfoNotFound"),
      httpStatus: 404,
    };
  }

  try {
    const updated = await updateABillingInfo(
      accountId,
      currentBillingInfo.id,
      mapAddressInputToBillingInfo(input.address),
      { idempotencyKey: input.idempotencyKey },
    );

    const billingAddress = mapAddress(updated.address);
    if (billingAddress == null) {
      return {
        ok: false,
        code: "INTERNAL",
        message: t("errors.internal"),
        httpStatus: 500,
      };
    }

    return { ok: true, response: { billingAddress } };
  } catch (error: unknown) {
    const mapped = await mapRecurlyError(error);
    return {
      ok: false,
      code: mapped.code,
      message: mapped.message,
      httpStatus: mapped.httpStatus,
      details: mapped.details,
    };
  }
}
