import { defineType, defineField } from "sanity";

export const eventConfirmationEmailAttachments = defineType({
  type: "object",
  name: "eventConfirmationEmailAttachments",
  title: "Event Confirmation Email Attachments",
  fields: [
    defineField({
      type: "string",
      name: "externalId",
      title: "External Id",
      validation: (e) => e.required(),
    }),
    defineField({ type: "string", name: "fileName", title: "File Name" }),
    defineField({ type: "string", name: "storageKey", title: "Storage Key" }),
    defineField({ type: "string", name: "mimeType", title: "Mime Type" }),
    defineField({
      type: "number",
      name: "sizeBytes",
      title: "Size Bytes",
      description: "The size of the attachment in bytes",
    }),
    defineField({ type: "string", name: "emailType", title: "Email Type" }),
  ],
});
