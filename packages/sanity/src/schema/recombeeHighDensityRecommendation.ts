import { defineField, defineType } from "sanity";

import { recombeeScenarioTypeField } from "./recombeeScenarioTypeField";

export const recombeeHighDensityRecommendation = defineType({
  type: "object",
  name: "recombeeHighDensityRecommendation",
  title: "Recombee High Density Recommendation",
  fields: [
    defineField({
      type: "boolean",
      name: "enableRecombeeRecommendations",
      title: "Enable Recombee Recommendations",
      initialValue: false,
    }),
    defineField({
      type: "string",
      name: "recombeeArticleScenarioId",
      title: "Recombee Article Scenario Id",
    }),
    defineField({
      type: "string",
      name: "recombeeVideoScenarioId",
      title: "Recombee Video Scenario Id",
    }),
    defineField({
      ...recombeeScenarioTypeField,
      description:
        "Must match how the scenarios are configured in the Recombee Admin UI.",
    }),
  ],
});
