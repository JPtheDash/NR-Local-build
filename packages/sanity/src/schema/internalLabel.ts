import { defineField } from "sanity";

export const internalLabelField = defineField({
  type: "string",
  name: "internalLabel",
  title: "Internal Label",
  description: "Identifies this item in the CMS. Not shown on the site.",
  validation: (rule) => rule.required(),
});
