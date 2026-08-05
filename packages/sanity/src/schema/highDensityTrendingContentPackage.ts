import { defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const highDensityTrendingContentPackage = defineType({
  type: "object",
  name: "highDensityTrendingContentPackage",
  title: "High Density Trending Content Package",
  preview: contentPackagePreviewConfig("High Density Trending"),
  fieldsets: [
    {
      name: "recombeeScenarios",
      title: "Recombee Scenarios",
      description:
        "Both scenarios are expected to be of type items-to-user in the Recombee Admin UI: this package has no item to compare to and nothing is being searched, so items-to-item and search-items scenarios will not work here.",
    },
  ],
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
      name: "articleScenarioId",
      title: "Article Recombee Scenario Id",
      fieldset: "recombeeScenarios",
      description:
        "Supplies the 12 articles. Must match the scenario id in the Recombee Admin UI.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "videoScenarioId",
      title: "Video Recombee Scenario Id",
      fieldset: "recombeeScenarios",
      description:
        "Supplies the video. Must match the scenario id in the Recombee Admin UI.",
      validation: (rule) => rule.required(),
    }),
  ],
});
