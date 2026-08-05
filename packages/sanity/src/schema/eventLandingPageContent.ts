import { defineType, defineField } from "sanity";

export const eventLandingPageContent = defineType({
  type: "object",
  name: "eventLandingPageContent",
  title: "Event Landing Page Content",
  fields: [
    defineField({
      type: "string",
      name: "externalId",
      title: "External Id",
      validation: (e) => e.required(),
    }),
    defineField({ type: "text", name: "content", title: "Content" }),
    defineField({
      type: "string",
      name: "type",
      title: "Type",
      validation: (e) => e.required(),
    }),
    defineField({ type: "number", name: "order", title: "Order" }),
    defineField({ type: "text", name: "styling", title: "Styling" }),
    defineField({ type: "number", name: "row", title: "Row" }),
    defineField({ type: "number", name: "column", title: "Column" }),
  ],
});
