import { useT } from "next-i18next/client";

type RecurlyTokenErrorDetail = Readonly<{
  field: string;
  messages: string[];
}>;

export type RecurlyTokenError = Readonly<{
  message: string;
  fields?: string[];
  details?: RecurlyTokenErrorDetail[];
}>;

export type RecurlyTokenMessages = Readonly<{
  validationFailed: string;
  invalidCardNumber: string;
  invalidExpiration: string;
  invalidSecurityCode: string;
  zipRequired: string;
  invalidBillingName: string;
  invalidCountry: string;
}>;

export const DEFAULT_RECURLY_TOKEN_MESSAGES: RecurlyTokenMessages = {
  validationFailed:
    "We couldn't process your card. Please check your details and try again.",
  invalidCardNumber: "Enter a valid card number.",
  invalidExpiration: "Enter a valid expiration date.",
  invalidSecurityCode: "Enter a valid security code.",
  zipRequired: "Enter your zip code.",
  invalidBillingName: "Enter a valid billing name.",
  invalidCountry: "Select a valid country.",
};

const FIELD_MESSAGE_KEYS: Readonly<Record<string, keyof RecurlyTokenMessages>> =
  {
    number: "invalidCardNumber",
    month: "invalidExpiration",
    year: "invalidExpiration",
    cvv: "invalidSecurityCode",
    postal_code: "zipRequired",
    first_name: "invalidBillingName",
    last_name: "invalidBillingName",
    country: "invalidCountry",
  };

export function useRecurlyTokenMessages(): RecurlyTokenMessages {
  const { t } = useT("subscription");
  return {
    validationFailed: t("checkoutPayment.validationFailed"),
    invalidCardNumber: t("checkoutPayment.invalidCardNumber"),
    invalidExpiration: t("checkoutPayment.invalidExpiration"),
    invalidSecurityCode: t("checkoutPayment.invalidSecurityCode"),
    zipRequired: t("checkoutPayment.zipRequired"),
    invalidBillingName: t("checkoutPayment.invalidBillingName"),
    invalidCountry: t("checkoutPayment.invalidCountry"),
  };
}

function messageForField(
  field: string,
  messages: RecurlyTokenMessages,
): string | null {
  const messageKey = FIELD_MESSAGE_KEYS[field];
  if (messageKey == null) {
    return null;
  }
  return messages[messageKey];
}

export function formatRecurlyTokenError(
  error: RecurlyTokenError,
  messages: RecurlyTokenMessages,
): string {
  const detail = error.details?.find(
    (entry) => entry.messages.length > 0 && entry.field.length > 0,
  );
  if (detail != null) {
    const mapped = messageForField(detail.field, messages);
    if (mapped != null) {
      return mapped;
    }
  }

  const fields = error.fields ?? [];

  for (const field of fields) {
    const mapped = messageForField(field, messages);
    if (mapped != null) {
      return mapped;
    }
  }

  return messages.validationFailed;
}
