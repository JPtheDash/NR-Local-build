import { defineArrayMember, defineField, defineType } from "sanity";

export const additionalContent = defineType({
  type: "object",
  name: "additionalContent",
  title: "Additional Content",
  fields: [
    defineField({
      type: "array",
      name: "promotedArticles",
      title: "Promoted Articles",
      validation: (Rule) => Rule.required().min(2).max(4),
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
  ],
});
