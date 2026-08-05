import { defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const mostPopularContentPackage = defineType({
  type: "object",
  name: "mostPopularContentPackage",
  title: "Most Popular Content Package",
  preview: contentPackagePreviewConfig("Most Popular"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionLabel",
      title: "Section Label",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "scenarioId",
      title: "Recombee Scenario Id",
      description:
        "Supplies the 6 articles. Expected to be of type items-to-user in the Recombee Admin UI; every visitor sees the same shared result. Must match the scenario id in the Recombee Admin UI.",
      validation: (rule) => rule.required(),
    }),
  ],
});
