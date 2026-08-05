import { BlockquoteIcon } from "@sanity/icons/Blockquote";
import { defineField, defineType } from "sanity";

const pullQuotePreviewTitle = (quote: unknown): string => {
  if (typeof quote !== "string" || quote.trim().length === 0) {
    return "Pull Quote";
  }

  if (quote.length > 80) {
    return `${quote.slice(0, 80)}…`;
  }

  return quote;
};

export const pullQuote = defineType({
  type: "object",
  name: "pullQuote",
  title: "Pull Quote",
  icon: BlockquoteIcon,
  fields: [
    defineField({
      type: "text",
      name: "quote",
      title: "Quote",
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "attribution",
      title: "Attribution",
    }),
    defineField({
      type: "text",
      name: "subCopy",
      title: "Sub-copy",
      rows: 2,
      description: "Optional supporting text displayed below the attribution.",
    }),
  ],
  preview: {
    select: { quote: "quote", attribution: "attribution" },
    prepare: ({ quote, attribution }) => ({
      title: pullQuotePreviewTitle(quote),
      subtitle: typeof attribution === "string" ? attribution : undefined,
    }),
  },
});
