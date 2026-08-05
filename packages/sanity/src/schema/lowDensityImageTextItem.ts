import { defineField, defineType } from "sanity";

export const lowDensityImageTextItem = defineType({
  type: "object",
  name: "lowDensityImageTextItem",
  title: "Image & Text Item",
  fields: [
    defineField({
      type: "image",
      name: "image",
      title: "Image",
      description: "Shown alongside the text. Decorative — no alt text needed.",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "text",
      name: "text",
      title: "Text",
      rows: 2,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "text", media: "image" },
  },
});
