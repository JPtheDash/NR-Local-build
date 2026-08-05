import type { SubscriptionShippingCreate } from "recurly";

import { parsePostalCode } from "@nr/sanity/lib/checkout/address-rules";

import type { SubscribeShipping } from "@/lib/checkout/subscribe-shipping-schema";
import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";

export function mapShippingFormToSubscribeShipping(
  data: ShippingFormData,
): SubscribeShipping {
  const { company, addressLine2, country } = data;

  return {
    firstName: data.firstName,
    lastName: data.lastName,
    addressLine1: data.addressLine1,
    city: data.city,
    state: data.state,
    postalCode:
      parsePostalCode(country, data.postalCode) ?? data.postalCode.trim(),
    country,
    ...(addressLine2 === "" ? {} : { addressLine2 }),
    ...(company === "" ? {} : { company }),
  };
}

export function mapSubscribeShippingToRecurly(
  shipping: SubscribeShipping,
): SubscriptionShippingCreate {
  return {
    address: {
      firstName: shipping.firstName,
      lastName: shipping.lastName,
      street1: shipping.addressLine1,
      city: shipping.city,
      region: shipping.state,
      postalCode: shipping.postalCode,
      country: shipping.country,
      ...(shipping.company == null ? {} : { company: shipping.company }),
      ...(shipping.addressLine2 == null
        ? {}
        : { street2: shipping.addressLine2 }),
    },
  };
}
