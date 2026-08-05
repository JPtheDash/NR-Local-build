export const paymentBrands = [
  "visa",
  "mastercard",
  "amex",
  "discover",
  "applePay",
  "googlePay",
  "paypal",
] as const;

export type PaymentBrand = (typeof paymentBrands)[number];

export const cardPaymentBrands = [
  "visa",
  "mastercard",
  "amex",
  "discover",
] as const satisfies readonly PaymentBrand[];

export const defaultPaymentBrands: PaymentBrand[] = [...paymentBrands];
