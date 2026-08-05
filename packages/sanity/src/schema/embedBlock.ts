import { ChartUpwardIcon } from "@sanity/icons/ChartUpward";
import { extractIframeSrc } from "@nr/shared/embed";
import { defineField, defineType } from "sanity";

export const embedBlock = defineType({
  type: "object",
  name: "embedBlock",
  title: "Embed / Chart",
  icon: ChartUpwardIcon,
  fields: [
    defineField({
      type: "text",
      name: "embed",
      title: "Embed code or URL",
      rows: 3,
      description:
        "Paste an <iframe> snippet or a URL (e.g. Infogram, charts, other embeds).",
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            !value || extractIframeSrc(value)
              ? true
              : "Enter a valid <iframe> snippet or URL.",
          ),
    }),
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      description: "Used for the caption and accessibility.",
    }),
    defineField({
      type: "number",
      name: "height",
      title: "Height (pixels)",
      description: "Defaults to 480 if left blank.",
      validation: (rule) => rule.positive().integer(),
    }),
  ],
  preview: {
    select: { title: "title", embed: "embed" },
    prepare: ({ title, embed }) => ({
      title: (typeof title === "string" && title) || "Embed / Chart",
      subtitle: typeof embed === "string" ? extractIframeSrc(embed) : undefined,
    }),
  },
});
