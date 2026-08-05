import { defineArrayMember, defineField, defineType } from "sanity";

import { COUNTRIES } from "../lib/checkout/country";

const COUNTRY_OPTIONS = COUNTRIES.map(({ title, value }) => ({
  title,
  value,
}));

type CheckoutCountrySettingsParent = Readonly<{
  availableCountries?: string[];
}>;

export const checkoutCountrySettings = defineType({
  type: "object",
  name: "checkoutCountrySettings",
  title: "Checkout Country Settings",
  description:
    "Countries offered on the Shipping Address and Payment screens, chosen from the code-defined country list.",
  fields: [
    defineField({
      type: "array",
      name: "availableCountries",
      title: "Available Countries",
      description:
        "Countries shoppers can choose from. Only these are offered on the Shipping Address and Payment screens.",
      of: [defineArrayMember({ type: "string" })],
      options: { list: COUNTRY_OPTIONS },
      initialValue: ["US"],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      type: "string",
      name: "defaultCountry",
      title: "Default Country",
      description:
        "The country pre-selected for shoppers on the Shipping Address and Payment screens.",
      options: { list: COUNTRY_OPTIONS, layout: "dropdown" },
      initialValue: "US",
      validation: (rule) =>
        rule.required().custom((value, context) => {
          const availableCountries = (
            context.parent as CheckoutCountrySettingsParent | undefined
          )?.availableCountries;

          if (
            typeof value === "string" &&
            availableCountries &&
            !availableCountries.includes(value)
          ) {
            return "Default country must be one of the available countries.";
          }

          return true;
        }),
    }),
  ],
  preview: {
    select: {
      availableCountries: "availableCountries",
      defaultCountry: "defaultCountry",
    },
    prepare({
      availableCountries,
      defaultCountry,
    }: {
      availableCountries?: string[];
      defaultCountry?: string;
    }) {
      const count = availableCountries?.length ?? 0;
      return {
        title: "Checkout Country Settings",
        subtitle: `${count} countries available · Default: ${defaultCountry ?? "None"}`,
      };
    },
  },
});
