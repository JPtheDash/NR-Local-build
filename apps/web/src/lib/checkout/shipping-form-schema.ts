import { z } from "zod";

import {
  postalFieldCopy,
  subdivisionFieldCopy,
} from "@/lib/checkout/address-field-copy";
import { refineCountryAddressFields } from "@/lib/checkout/refine-country-address";

export const shippingFormSchema = z
  .object({
    firstName: z.string().trim().min(1, "errors.firstNameRequired"),
    lastName: z.string().trim().min(1, "errors.lastNameRequired"),
    company: z.string().trim(),
    addressLine1: z.string().trim().min(1, "errors.addressRequired"),
    addressLine2: z.string().trim(),
    city: z.string().trim().min(1, "errors.cityRequired"),
    country: z.string().length(2, "errors.countryRequired"),
    state: z.string().trim(),
    postalCode: z.string().trim().min(1, "errors.zipCodeRequired"),
  })
  .superRefine((data, context) => {
    refineCountryAddressFields(data, context, (issue) => {
      switch (issue.tag) {
        case "EmptySubdivision":
          return subdivisionFieldCopy[issue.subdivisionKind].required;
        case "InvalidSubdivision":
          return subdivisionFieldCopy[issue.subdivisionKind].invalid;
        case "InvalidPostal":
          return postalFieldCopy[issue.postalKind].shippingError;
      }
    });
  });

export type ShippingFormData = z.infer<typeof shippingFormSchema>;
