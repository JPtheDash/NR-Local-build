import { defineField } from "sanity";

export const recombeeScenarioTypeField = defineField({
  type: "string",
  name: "recombeeScenarioType",
  title: "Recombee Scenario Type",
  description:
    "Must match how the scenario is configured in the Recombee Admin UI.",
  options: {
    list: [
      { title: "Items to User", value: "items-to-user" },
      { title: "Items to Item", value: "items-to-item" },
      { title: "Search Items", value: "search-items" },
    ],
    layout: "radio",
  },
  initialValue: "items-to-user",
});
