import { defineField, defineType } from "sanity";

export const navTextLink = defineType({
  type: "object",
  name: "navTextLink",
  title: "Text Link",
  fields: [
    defineField({
      type: "string",
      name: "label",
      title: "Label",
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
      subtitle: "href",
    },
  },
});
