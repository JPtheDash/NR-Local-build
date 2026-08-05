import { defineField, defineType } from "sanity";

export const quoteCard = defineType({
  type: "object",
  name: "quoteCard",
  title: "Quote Card",
  fields: [
    defineField({
      type: "text",
      name: "quote",
      title: "Quote",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "quoteAuthor",
      title: "Quote Author",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "reference",
      name: "article",
      title: "Article",
      to: [{ type: "article" }],
      validation: (e) => e.required(),
    }),
  ],
});
