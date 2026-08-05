import { ShareIcon } from "@sanity/icons/Share";
import {
  resolveSupportedPlatform,
  SUPPORTED_SOCIAL_PLATFORMS,
  supportedPlatformsDescription,
  validateSupportedPlatformUrl,
} from "@nr/shared/supported-platforms";
import { defineField, defineType } from "sanity";

export const socialEmbed = defineType({
  type: "object",
  name: "socialEmbed",
  title: "Social Embed",
  icon: ShareIcon,
  fields: [
    defineField({
      type: "url",
      name: "url",
      title: "Post URL",
      description: supportedPlatformsDescription(SUPPORTED_SOCIAL_PLATFORMS),
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            validateSupportedPlatformUrl(value, SUPPORTED_SOCIAL_PLATFORMS),
          ),
    }),
  ],
  preview: {
    select: { url: "url" },
    prepare: ({ url }) => {
      const platform =
        typeof url === "string"
          ? resolveSupportedPlatform(url, SUPPORTED_SOCIAL_PLATFORMS)
          : undefined;

      return {
        title: platform ? `${platform.name} post` : "Social Embed",
        subtitle: typeof url === "string" ? url : undefined,
      };
    },
  },
});
