import { getT, initServerI18next } from "next-i18next/server";
import type {
  BillingInfo,
  BillingInfoCreate,
  Subscription,
  SubscriptionUpdate,
} from "recurly";
import { z } from "zod";

import { resolveLiveSubscription } from "@/lib/account/primary-subscription";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { mapBillingInfoToPaymentMethod } from "@/lib/billing/map-payment-method";
import { getSubscriptionBillingInfo } from "@/lib/billing/payment-methods";
import { verifyStoredPaymentMethod } from "@/lib/billing/verify-stored-payment";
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

const paymentSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("token"),
    tokenId: z.string().min(1),
  }),
  z.object({
    type: z.literal("stored"),
    billingInfoId: z.string().min(1),
  }),
]);

export const updateSubscriptionPaymentSchema = z.object({
  payment: paymentSchema,
  threeDSecureActionResultTokenId: z.string().min(1).optional(),
  idempotencyKey: z.string().min(1),
});

export type UpdateSubscriptionPaymentRequest = z.infer<
  typeof updateSubscriptionPaymentSchema
>;

export type UpdateSubscriptionPaymentSuccess = Readonly<{
  paymentMethod: StoredPaymentMethod;
}>;

export type UpdateSubscriptionPaymentResult =
  | { ok: true; response: UpdateSubscriptionPaymentSuccess }
  | {
      ok: false;
      code: ErrorCode | "NOT_CONFIGURED";
      message: string;
      httpStatus: number;
      details?: Record<string, unknown>;
    };

// The generated Recurly types omit the per-request options argument, which is
// how idempotency keys are sent.
type CreateBillingInfoWithOptions = (
  accountId: string,
  body: BillingInfoCreate,
  options?: { headers?: Record<string, string> },
) => Promise<BillingInfo>;

type UpdateSubscriptionWithOptions = (
  subscriptionId: string,
  body: SubscriptionUpdate,
  options?: { headers?: Record<string, string> },
) => Promise<Subscription>;

function buildTokenBillingInfo(
  tokenId: string,
  threeDSecureActionResultTokenId?: string,
): BillingInfoCreate {
  const billingInfo: BillingInfoCreate = { tokenId };
  if (threeDSecureActionResultTokenId != null) {
    billingInfo.threeDSecureActionResultTokenId =
      threeDSecureActionResultTokenId;
  }
  return billingInfo;
}

async function createBillingInfo(
  accountId: string,
  body: BillingInfoCreate,
  options: RecurlyMutateOptions,
): Promise<BillingInfo> {
  const client = getRecurlyClient();
  const createWithOptions: CreateBillingInfoWithOptions =
    client.createBillingInfo.bind(client);
  return createWithOptions(accountId, body, getIdempotencyKeyHeaders(options));
}

async function updateSubscriptionBillingInfoId(
  subscriptionId: string,
  billingInfoId: string,
  options: RecurlyMutateOptions,
): Promise<Subscription> {
  const client = getRecurlyClient();
  const updateWithOptions: UpdateSubscriptionWithOptions =
    client.updateSubscription.bind(client);
  return updateWithOptions(
    subscriptionId,
    { billingInfoId },
    getIdempotencyKeyHeaders(options),
  );
}

export async function updateSubscriptionPayment(
  clerkUserId: string,
  subscriptionId: string,
  input: UpdateSubscriptionPaymentRequest,
): Promise<UpdateSubscriptionPaymentResult> {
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

  const mutateOptions = { idempotencyKey: input.idempotencyKey };

  try {
    let billingInfoId: string;

    if (input.payment.type === "stored") {
      const ownsPaymentMethod = await verifyStoredPaymentMethod(
        clerkUserId,
        input.payment.billingInfoId,
      );
      if (!ownsPaymentMethod) {
        return {
          ok: false,
          code: "FORBIDDEN",
          message: t("errors.foreignBillingInfo"),
          httpStatus: 403,
        };
      }
      billingInfoId = input.payment.billingInfoId;
    } else {
      const created = await createBillingInfo(
        accountId,
        buildTokenBillingInfo(
          input.payment.tokenId,
          input.threeDSecureActionResultTokenId,
        ),
        mutateOptions,
      );
      if (created.id == null) {
        return {
          ok: false,
          code: "INTERNAL",
          message: t("errors.internal"),
          httpStatus: 500,
        };
      }
      billingInfoId = created.id;
    }

    const updatedSubscription = await updateSubscriptionBillingInfoId(
      subscriptionId,
      billingInfoId,
      mutateOptions,
    );

    const billingInfo = await getSubscriptionBillingInfo(
      accountId,
      updatedSubscription,
    );
    const paymentMethod =
      billingInfo == null ? null : mapBillingInfoToPaymentMethod(billingInfo);
    if (paymentMethod == null) {
      return {
        ok: false,
        code: "INTERNAL",
        message: t("errors.internal"),
        httpStatus: 500,
      };
    }

    return { ok: true, response: { paymentMethod } };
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
