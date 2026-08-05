import { defineArrayMember, defineField, defineType } from "sanity";

export const faqContentPackage = defineType({
  type: "object",
  name: "faqContentPackage",
  title: "FAQ Content Package",
  fields: [
    defineField({ type: "string", name: "title", title: "Title" }),
    defineField({
      type: "faqContactCard",
      name: "contactCard",
      title: "Contact Card",
    }),
    defineField({
      type: "array",
      name: "items",
      title: "Items",
      validation: (e) => e.required(),
      of: [defineArrayMember({ type: "faqItem" })],
    }),
  ],
});

export const faqContactCard = defineType({
  type: "object",
  name: "faqContactCard",
  title: "FAQ Contact Card",
  fields: [
    defineField({
      type: "string",
      name: "heading",
      title: "Heading",
      validation: (e) => e.required(),
    }),
    defineField({ type: "string", name: "email", title: "Email" }),
    defineField({
      type: "string",
      name: "phone",
      title: "Phone",
      description: "Phone number",
    }),
    defineField({
      type: "string",
      name: "helpCenterLabel",
      title: "Help Center Label",
      description: "Help center button label",
    }),
    defineField({
      type: "string",
      name: "helpCenterHref",
      title: "Help Center Href",
      description: "Help Center Link",
    }),
  ],
});

export const faqItem = defineType({
  type: "object",
  name: "faqItem",
  title: "FAQ Item",
  fields: [
    defineField({ type: "string", name: "question", title: "Question" }),
    defineField({
      type: "array",
      name: "answer",
      title: "Answer",
      of: [defineArrayMember({ type: "block" })],
    }),
  ],
});
