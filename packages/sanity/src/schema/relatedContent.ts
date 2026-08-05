import { defineArrayMember, defineField, defineType } from "sanity";

export const relatedContent = defineType({
  type: "object",
  name: "relatedContent",
  title: "Related Content",
  fields: [
    defineField({
      type: "array",
      name: "relatedArticles",
      title: "Related Articles",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
    defineField({
      type: "array",
      name: "relatedArchivalArticles",
      title: "Related Archival Articles",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
  ],
});
