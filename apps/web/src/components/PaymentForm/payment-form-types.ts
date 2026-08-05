export type CardBrand = "visa" | "master" | "american_express" | "discover";
export type FocusedField = "number" | "expiry" | "cvv";
export type HostedFieldState = Readonly<{ empty: boolean; valid: boolean }>;

export const initialHostedFieldState: HostedFieldState = {
  empty: true,
  valid: false,
};
