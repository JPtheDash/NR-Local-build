import type {
  PostalKind,
  SubdivisionKind,
} from "@nr/sanity/lib/checkout/address-rules";

export const postalFieldCopy = {
  usZip: {
    inputMode: "numeric",
    shippingLabel: "zipCode",
    shippingPlaceholder: "zipCodePlaceholder",
    shippingError: "errors.zipCodeUsFormat",
    paymentLabel: "zipCode",
    paymentPlaceholder: "zipCodePlaceholder",
    paymentInvalid: "invalidZipCode",
    paymentRequired: "zipRequired",
  },
  caPostal: {
    inputMode: "text",
    shippingLabel: "postalCode",
    shippingPlaceholder: "postalCodePlaceholder",
    shippingError: "errors.zipCodeCaFormat",
    paymentLabel: "postalCode",
    paymentPlaceholder: "postalCodePlaceholder",
    paymentInvalid: "invalidPostalCode",
    paymentRequired: "postalRequired",
  },
  generic: {
    inputMode: "text",
    shippingLabel: "postalCode",
    shippingPlaceholder: "postalCodePlaceholder",
    shippingError: "errors.zipCodeRequired",
    paymentLabel: "postalCode",
    paymentPlaceholder: "postalCodePlaceholder",
    paymentInvalid: "invalidPostalCode",
    paymentRequired: "postalRequired",
  },
} as const satisfies Record<
  PostalKind,
  Readonly<{
    inputMode: "numeric" | "text";
    shippingLabel: string;
    shippingPlaceholder: string;
    shippingError: string;
    paymentLabel: string;
    paymentPlaceholder: string;
    paymentInvalid: string;
    paymentRequired: string;
  }>
>;

export const subdivisionFieldCopy = {
  state: {
    label: "state",
    required: "errors.stateRequired",
    invalid: "errors.stateInvalid",
  },
  province: {
    label: "province",
    required: "errors.provinceRequired",
    invalid: "errors.provinceInvalid",
  },
} as const satisfies Record<
  SubdivisionKind,
  Readonly<{ label: string; required: string; invalid: string }>
>;
