import { defineField, defineType } from "sanity";

export const personRole = defineType({
  type: "object",
  name: "personRole",
  title: "Person Role",
  fields: [
    defineField({
      type: "string",
      name: "role",
      title: "Role",
      validation: (e) => e.required(),
    }),
    defineField({ type: "text", name: "description", title: "Description" }),
  ],
});
