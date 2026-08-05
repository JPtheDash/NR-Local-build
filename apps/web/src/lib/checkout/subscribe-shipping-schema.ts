import { z } from "zod";

import { parsePostalCode } from "@nr/sanity/lib/checkout/address-rules";

import { refineCountryAddressFields } from "@/lib/checkout/refine-country-address";

export const subscribeShippingSchema = z
  .object({
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    addressLine1: z.string().trim().min(1),
    addressLine2: z.string().trim().optional(),
    company: z.string().trim().optional(),
    city: z.string().trim().min(1),
    state: z.string().trim(),
    postalCode: z.string().trim().min(1),
    country: z.string().length(2).default("US"),
  })
  .superRefine((data, context) => {
    refineCountryAddressFields(data, context, (issue) => {
      switch (issue.tag) {
        case "EmptySubdivision":
          return "State or province is required";
        case "InvalidSubdivision":
          return "Invalid state or province";
        case "InvalidPostal":
          return "Invalid postal code";
      }
    });
  })
  .transform((data) => ({
    ...data,
    postalCode:
      parsePostalCode(data.country, data.postalCode) ?? data.postalCode,
  }));

export type SubscribeShipping = z.infer<typeof subscribeShippingSchema>;
