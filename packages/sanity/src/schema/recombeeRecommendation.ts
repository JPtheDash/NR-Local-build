import { defineField, defineType } from "sanity";

import { recombeeScenarioTypeField } from "./recombeeScenarioTypeField";

export const recombeeRecommendation = defineType({
  type: "object",
  name: "recombeeRecommendation",
  title: "Recombee Recommendation",
  fields: [
    defineField({
      type: "boolean",
      name: "enableRecombeeRecommendations",
      title: "Enable Recombee Recommendations",
      initialValue: false,
    }),
    defineField({
      type: "string",
      name: "recombeeScenarioId",
      title: "Recombee Scenario Id",
    }),
    recombeeScenarioTypeField,
  ],
});
