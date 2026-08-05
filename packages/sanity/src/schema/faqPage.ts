import { defineField, defineType } from "sanity";

export const faqPage = defineType({
  type: "document",
  name: "faqPage",
  title: "FAQ Page",
  fields: [
    defineField({
      type: "faqContentPackage",
      name: "faqContentPackage",
      title: "FAQ Content Package",
    }),
  ],
});
