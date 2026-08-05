import type { BillingInfo } from "recurly";

export const storedPaymentMethodTypes = [
  "card",
  "paypal",
  "amazon",
  "apple_pay",
  "google_pay",
  "other",
] as const;

export type StoredPaymentMethodType = (typeof storedPaymentMethodTypes)[number];

export type StoredPaymentMethod = {
  billingInfoId: string;
  type: StoredPaymentMethodType;
  brand?: string;
  last4?: string;
  expMonth?: number;
  expYear?: number;
  isDefault: boolean;
};

export function primaryStoredPaymentMethod(
  methods: StoredPaymentMethod[],
): StoredPaymentMethod | null {
  return methods.find((method) => method.isDefault) ?? methods[0] ?? null;
}

function lookupCardBrandAlias(key: string): string | undefined {
  if (key === "visa") {
    return "visa";
  }
  if (key === "mastercard") {
    return "mastercard";
  }
  if (key === "american express" || key === "amex") {
    return "amex";
  }
  if (key === "discover") {
    return "discover";
  }
  return undefined;
}

function normalizeCardBrand(cardType: string): string {
  const key = cardType.trim().toLowerCase();
  return lookupCardBrandAlias(key) ?? key.replaceAll(/\s+/g, "_");
}

function includesIgnoreCase(
  value: string | null | undefined,
  needle: string,
): boolean {
  return value?.toLowerCase().includes(needle) ?? false;
}

function resolvePaymentMethodType(
  paymentMethod: BillingInfo["paymentMethod"],
  cardType: string | undefined,
): Pick<StoredPaymentMethod, "type" | "brand"> {
  if (includesIgnoreCase(cardType, "apple pay")) {
    return { type: "apple_pay" };
  }

  if (includesIgnoreCase(cardType, "google pay")) {
    return { type: "google_pay" };
  }

  if (
    paymentMethod?.billingAgreementId != null &&
    includesIgnoreCase(cardType, "amazon")
  ) {
    return { type: "amazon" };
  }

  if (paymentMethod?.billingAgreementId != null) {
    return { type: "paypal" };
  }

  if (cardType != null || paymentMethod?.lastFour != null) {
    return {
      type: "card",
      ...(cardType == null ? {} : { brand: normalizeCardBrand(cardType) }),
    };
  }

  return { type: "other" };
}

export function mapBillingInfoToPaymentMethod(
  billingInfo: BillingInfo,
): StoredPaymentMethod | null {
  if (billingInfo.id == null) {
    return null;
  }

  const { paymentMethod } = billingInfo;
  const cardType = paymentMethod?.cardType ?? undefined;
  const { type, brand } = resolvePaymentMethodType(paymentMethod, cardType);

  return {
    billingInfoId: billingInfo.id,
    type,
    ...(brand == null ? {} : { brand }),
    ...(paymentMethod?.lastFour == null
      ? {}
      : { last4: paymentMethod.lastFour }),
    ...(paymentMethod?.expMonth == null
      ? {}
      : { expMonth: paymentMethod.expMonth }),
    ...(paymentMethod?.expYear == null
      ? {}
      : { expYear: paymentMethod.expYear }),
    isDefault: billingInfo.primaryPaymentMethod === true,
  };
}
