import { defineField, defineType } from "sanity";

export const subscriptionCtaBlock = defineType({
  type: "object",
  name: "subscriptionCtaBlock",
  title: "Subscription CTA Block",
  fields: [
    defineField({
      type: "image",
      name: "image",
      title: "Image",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "text",
      name: "text",
      title: "Text",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "ctaButtonText",
      title: "CTA Button Text",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "ctaLink",
      title: "CTA Link",
      validation: (e) => e.required(),
    }),
  ],
});
