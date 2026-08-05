import { DocumentPdfIcon } from "@sanity/icons/DocumentPdf";
import { isHttpUrl } from "@nr/shared/validation";
import { defineField, defineType } from "sanity";

export const pdfEmbed = defineType({
  type: "object",
  name: "pdfEmbed",
  title: "PDF",
  icon: DocumentPdfIcon,
  fields: [
    defineField({
      type: "file",
      name: "file",
      title: "PDF file",
      options: { accept: "application/pdf" },
    }),
    defineField({
      type: "url",
      name: "scribdUrl",
      title: "Scribd URL",
      description:
        "Legacy support — link to an existing Scribd document instead of uploading a file.",
      validation: (rule) =>
        rule.custom((value) =>
          !value || isHttpUrl(value) ? true : "Enter a valid URL",
        ),
    }),
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      description: "Shown as the caption and used for accessibility.",
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const hasFile = Boolean(
        (value as { file?: { asset?: unknown } } | undefined)?.file?.asset,
      );
      const hasScribdUrl = Boolean(
        (value as { scribdUrl?: string } | undefined)?.scribdUrl,
      );

      return hasFile || hasScribdUrl
        ? true
        : "Upload a PDF file or provide a Scribd URL.";
    }),
  preview: {
    select: { title: "title", filename: "file.asset.originalFilename" },
    prepare: ({ title, filename }) => ({
      title:
        (typeof title === "string" && title) ||
        (typeof filename === "string" && filename) ||
        "PDF",
    }),
  },
});
