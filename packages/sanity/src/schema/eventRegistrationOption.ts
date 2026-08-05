import { defineType, defineField } from "sanity";

export const eventRegistrationOption = defineType({
  type: "object",
  name: "eventRegistrationOption",
  title: "Event Registration Option",
  fields: [
    defineField({
      type: "string",
      name: "externalId",
      title: "External Id",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "optionType",
      title: "Option Type",
      validation: (e) => e.required(),
    }),
    defineField({ type: "string", name: "name", title: "Name" }),
    defineField({ type: "text", name: "description", title: "Description" }),
    defineField({ type: "number", name: "amountCents", title: "Amount Cents" }),
    defineField({ type: "string", name: "currency", title: "Currency" }),
    defineField({ type: "number", name: "maxQuantity", title: "Max Quantity" }),
    defineField({ type: "number", name: "sortOrder", title: "Sort Order" }),
    defineField({ type: "boolean", name: "isActive", title: "Is Active" }),
    defineField({
      type: "text",
      name: "stripePriceId",
      title: "Stripe Price Id",
    }),
    defineField({ type: "boolean", name: "isClosed", title: "Is Closed" }),
    defineField({ type: "number", name: "capacity", title: "Capacity" }),
    defineField({ type: "number", name: "maxGuests", title: "Max Guests" }),
  ],
});
