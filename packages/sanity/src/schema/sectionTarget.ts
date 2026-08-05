import { defineField, defineType } from "sanity";

import { ReportColumnKeyInput } from "../components/report-column-key-input";

export const sectionTarget = defineType({
  type: "object",
  name: "sectionTarget",
  title: "Section Target",
  preview: {
    select: { title: "columnKey", subtitle: "monthlyTarget" },
    prepare: ({ title, subtitle }) => ({
      title: title ?? "No section selected",
      subtitle: subtitle === undefined ? undefined : `${subtitle} per month`,
    }),
  },
  fields: [
    defineField({
      type: "string",
      name: "columnKey",
      title: "Report Section",
      description: "A column key from an Author Report.",
      components: { input: ReportColumnKeyInput },
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "number",
      name: "monthlyTarget",
      title: "Monthly Target",
      description: "Expected published pieces per month for this section.",
      validation: (rule) => rule.required().min(0),
    }),
  ],
});
