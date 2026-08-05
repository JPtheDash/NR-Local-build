import type { CardBrand } from "@/components/PaymentForm/payment-form-types";

const CARD_BRANDS = ["visa", "master", "american_express", "discover"] as const;

export function isRecurlyCardBrand(brand: string): brand is CardBrand {
  return CARD_BRANDS.includes(brand);
}

const CARD_NUMBER_LENGTH_BY_BRAND: Record<CardBrand, number> = {
  visa: 16,
  master: 16,
  american_express: 15,
  discover: 16,
};

// Recurly's hosted CardNumberElement reports `valid` from a Luhn checksum
// only — it does not check that the digit count matches the detected
// brand, so a 19-digit "Amex" can still read as valid. Cross-check length
// ourselves since the iframe can't be given a brand-specific maxLength.
export function matchesExpectedCardNumberLength(
  brand: CardBrand | null,
  length: number,
): boolean {
  if (brand == null) {
    return true;
  }
  return length === CARD_NUMBER_LENGTH_BY_BRAND[brand];
}
