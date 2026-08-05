import { getT, initServerI18next } from "next-i18next/server";
import { errors as recurlyErrors } from "recurly";
import type { TransactionError } from "recurly";

import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export const ERROR_CODES = [
  "VALIDATION_ERROR",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "SESSION_INVALID",
  "EMAIL_EXISTS",
  "ALREADY_SUBSCRIBED",
  "ALREADY_CLAIMED",
  "THREE_D_SECURE_REQUIRED",
  "PAYMENT_DECLINED",
  "PAYMENT_RETRYABLE",
  "RATE_LIMITED",
  "WEBHOOK_INVALID",
  "INTERNAL",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export type MappedRecurlyError = {
  code: ErrorCode;
  httpStatus: number;
  message: string;
  details?: Record<string, unknown>;
};

const PAYMENT_DECLINED_CODES = new Set([
  "card_declined",
  "card_declined_insufficient_funds",
  "card_declined_limit_exceeded",
  "card_declined_hold",
  "card_declined_stolen_card",
  "card_declined_pickup_card",
  "card_declined_lost_card",
  "card_declined_fraudulent",
  "card_declined_invalid",
  "card_declined_expired_card",
  "card_declined_restricted_card",
  "card_declined_security_code",
  "insufficient_funds",
  "fraud_security_code",
  "fraud_stolen_card",
  "fraud_velocity",
  "fraud_generic",
  "fraud_address",
  "fraud_ip_address",
  "fraud_gateway",
  "fraud_too_many_attempts",
  "declined",
  "declined_expiration_date",
  "declined_security_code",
  "declined_card_number",
]);

const PAYMENT_RETRYABLE_CODES = new Set([
  "try_again",
  "temporary_hold",
  "contact_gateway",
  "gateway_timeout",
  "gateway_error",
  "processor_unavailable",
  "too_many_attempts",
]);

type PaymentTranslator = (key: string) => string;

function getTransactionError(error: unknown): TransactionError | undefined {
  if (!(error instanceof Error) || !("transactionError" in error)) {
    return undefined;
  }

  const { transactionError } = error;
  if (transactionError != null) {
    return transactionError;
  }

  return undefined;
}

function getDeclineCode(
  transactionError: TransactionError,
): string | undefined {
  return transactionError.code ?? transactionError.declineCode ?? undefined;
}

function mapTransactionError(
  transactionError: TransactionError,
  t: PaymentTranslator,
): MappedRecurlyError | undefined {
  const declineCode = getDeclineCode(transactionError);

  if (declineCode === "three_d_secure_action_required") {
    return {
      code: "THREE_D_SECURE_REQUIRED",
      httpStatus: 422,
      message: t("errors.threeDSecureRequired"),
      details: {
        actionTokenId: transactionError.threeDSecureActionTokenId ?? undefined,
      },
    };
  }

  if (
    declineCode != null &&
    (PAYMENT_RETRYABLE_CODES.has(declineCode) ||
      declineCode.startsWith("try_again"))
  ) {
    return {
      code: "PAYMENT_RETRYABLE",
      httpStatus: 402,
      message: t("errors.paymentRetryable"),
    };
  }

  if (
    declineCode != null &&
    (PAYMENT_DECLINED_CODES.has(declineCode) ||
      declineCode.startsWith("fraud_"))
  ) {
    return {
      code: "PAYMENT_DECLINED",
      httpStatus: 402,
      message: t("errors.paymentDeclined"),
    };
  }

  return undefined;
}

export async function mapRecurlyError(
  error: unknown,
): Promise<MappedRecurlyError> {
  const { t } = await getT("payment", { lng: "en" });

  if (error instanceof recurlyErrors.NotFoundError) {
    return {
      code: "NOT_FOUND",
      httpStatus: 404,
      message: t("errors.notFound"),
    };
  }

  if (error instanceof recurlyErrors.ValidationError) {
    return {
      code: "VALIDATION_ERROR",
      httpStatus: 400,
      message: t("errors.validationError"),
      details: { params: error.params },
    };
  }

  if (error instanceof recurlyErrors.InvalidTokenError) {
    return {
      code: "VALIDATION_ERROR",
      httpStatus: 400,
      message: t("errors.invalidPaymentToken"),
    };
  }

  if (error instanceof recurlyErrors.RateLimitedError) {
    return {
      code: "RATE_LIMITED",
      httpStatus: 429,
      message: t("errors.rateLimited"),
    };
  }

  const transactionError = getTransactionError(error);
  if (transactionError != null) {
    const mapped = mapTransactionError(transactionError, t);
    if (mapped != null) {
      return mapped;
    }
  }

  return {
    code: "INTERNAL",
    httpStatus: 500,
    message: t("errors.internal"),
  };
}
