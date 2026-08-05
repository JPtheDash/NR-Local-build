import { defineField, defineType } from "sanity";

import {
  isSocialMediaPlatform,
  SOCIAL_MEDIA_PLATFORMS,
  socialMediaPlatformByValue,
} from "../lib/social-media/platform";
import type { SocialMediaPlatform } from "../lib/social-media/platform";
import { isSocialMediaAccountUrl } from "../lib/social-media/is-social-media-account-url";

export type { SocialMediaPlatform } from "../lib/social-media/platform";

type SocialMediaAccountParent = Readonly<{
  platform?: SocialMediaPlatform;
}>;

export const socialMediaAccount = defineType({
  type: "object",
  name: "socialMediaAccount",
  title: "Social Media Account",
  fields: [
    defineField({
      type: "string",
      name: "platform",
      title: "Platform",
      options: {
        list: SOCIAL_MEDIA_PLATFORMS.map(({ title, value, icon }) => ({
          title,
          value,
          icon,
        })),
        layout: "dropdown",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "url",
      title: "URL",
      validation: (rule) =>
        // eslint-disable-next-line sonarjs/function-return-type
        rule.required().custom((value, context) => {
          if (!value || typeof value !== "string") {
            return true;
          }

          const parent = context.parent as SocialMediaAccountParent;
          if (isSocialMediaAccountUrl(parent.platform, value)) {
            return true;
          }

          if (parent.platform === "email") {
            return "Enter a valid email address";
          }

          return "Enter a valid http or https URL";
        }),
    }),
  ],
  preview: {
    select: {
      platform: "platform",
      url: "url",
    },
    prepare({ platform, url }) {
      const entry = isSocialMediaPlatform(platform)
        ? socialMediaPlatformByValue[platform]
        : undefined;

      return {
        title: entry?.title ?? "Social account",
        subtitle: url,
        media: entry?.icon,
      };
    },
  },
});
