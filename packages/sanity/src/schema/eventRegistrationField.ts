import { defineType, defineField } from "sanity";

export const eventRegistrationField = defineType({
  type: "object",
  name: "eventRegistrationField",
  title: "Event Registration Field",
  fields: [
    defineField({
      type: "string",
      name: "externalId",
      title: "External Id",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "fieldKey",
      title: "Field Key",
      validation: (e) => e.required(),
    }),
    defineField({ type: "string", name: "label", title: "Label" }),
    defineField({
      type: "string",
      name: "type",
      title: "Type",
      validation: (e) => e.required(),
    }),
    defineField({ type: "boolean", name: "isRequired", title: "Is Required" }),
    defineField({ type: "number", name: "sortOrder", title: "Sort Order" }),
    defineField({ type: "text", name: "optionsJson", title: "Options Json" }),
    defineField({ type: "text", name: "helpText", title: "Help Text" }),
  ],
});
