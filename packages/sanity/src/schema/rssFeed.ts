import { defineField, defineType } from "sanity";

import { isHttpUrl } from "@nr/shared/validation";

export const rssFeed = defineType({
  type: "object",
  name: "rssFeed",
  title: "RSS Feed",
  fields: [
    defineField({
      type: "string",
      name: "label",
      title: "Label",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "url",
      title: "URL",
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            !value || typeof value !== "string" || isHttpUrl(value)
              ? true
              : "Enter a valid http or https URL",
          ),
    }),
  ],
});
