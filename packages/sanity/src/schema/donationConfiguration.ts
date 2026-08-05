import { HeartIcon } from "@sanity/icons/Heart";
import { defineArrayMember, defineField, defineType } from "sanity";

export const donationConfiguration = defineType({
  type: "document",
  name: "donationConfiguration",
  title: "Donation Configuration",
  icon: HeartIcon,
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
    }),
    defineField({
      type: "string",
      name: "donationItemCode",
      title: "Donation Item Code",
      description: "Recurly item code for the one-time donation charge",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "number",
      name: "minimum",
      title: "Minimum (USD)",
      description: "Minimum accepted donation amount in dollars",
      validation: (rule) => rule.required().positive(),
    }),
    defineField({
      type: "number",
      name: "maximum",
      title: "Maximum (USD)",
      description: "Maximum accepted donation amount in dollars",
      validation: (rule) =>
        rule
          .required()
          .positive()
          .custom((maximum, context) => {
            const minimum = context.document?.minimum;
            if (
              typeof maximum === "number" &&
              typeof minimum === "number" &&
              maximum < minimum
            ) {
              return "Maximum must be greater than or equal to minimum";
            }
            return true;
          }),
    }),
    defineField({
      type: "number",
      name: "threshold",
      title: "Gift Threshold (USD)",
      description:
        "Donations at or above this dollar amount qualify for gift item codes",
      validation: (rule) => rule.positive(),
    }),
    defineField({
      type: "heroImage",
      name: "giftImage",
      title: "Gift Image",
    }),
    defineField({
      type: "array",
      name: "giftItemCodes",
      title: "Gift Item Codes",
      description:
        "Recurly item codes added as $0 line items when the gift threshold is met",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.unique(),
    }),
  ],
  preview: {
    select: {
      title: "title",
      donationItemCode: "donationItemCode",
      minimum: "minimum",
      maximum: "maximum",
      media: "giftImage.image",
    },
    prepare({ title, donationItemCode, minimum, maximum, media }) {
      const range =
        typeof minimum === "number" && typeof maximum === "number"
          ? `$${minimum}–$${maximum}`
          : null;
      const subtitle = [donationItemCode, range].filter(Boolean).join(" · ");

      return {
        title: title || "Donation Configuration",
        subtitle: subtitle || undefined,
        media,
      };
    },
  },
});
