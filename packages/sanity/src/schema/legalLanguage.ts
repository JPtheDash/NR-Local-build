import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineArrayMember, defineField, defineType } from "sanity";

export const legalLanguage = defineType({
  type: "document",
  name: "legalLanguage",
  title: "Legal Language",
  icon: DocumentTextIcon,
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      description: "Internal name. Not shown on the front end.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "array",
      name: "body",
      title: "Body",
      description: "The legal copy shown above the footer copyright line.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Normal", value: "normal" }],
          lists: [],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { title: "title" },
  },
});
