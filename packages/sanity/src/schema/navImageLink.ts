import { defineField, defineType } from "sanity";

export const navImageLink = defineType({
  type: "object",
  name: "navImageLink",
  title: "Image Link",
  fields: [
    defineField({
      type: "string",
      name: "label",
      title: "Label",
      description: "Used as image alt text. Not shown on the front end.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "image",
      name: "image",
      title: "Image",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "href",
      title: "Href",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "boolean",
      name: "openInNewTab",
      title: "Open in New Tab",
    }),
  ],
  preview: {
    select: {
      title: "label",
      media: "image",
    },
  },
});
