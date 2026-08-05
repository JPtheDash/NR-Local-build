import { PlayIcon } from "@sanity/icons/Play";
import {
  isUrlOnSupportedPlatforms,
  SUPPORTED_VIDEO_PLATFORMS,
  supportedPlatformsDescription,
  unsupportedPlatformUrlMessage,
} from "@nr/shared/supported-platforms";
import { isConnatixVideoId } from "@nr/shared/video-embed";
import { defineField, defineType } from "sanity";

import { videoOrientationField } from "../lib/video-orientation-field";
import { VideoEmbedPreview } from "../components/video-embed-preview";

const hasVideoFile = (value: unknown): boolean =>
  Boolean((value as { file?: { asset?: unknown } } | undefined)?.file?.asset);

const hasVideoUrl = (value: unknown): boolean =>
  Boolean((value as { url?: string } | undefined)?.url);

// The url slot doubles as the Connatix input: a bare Connatix media id (GUID)
// mounts the Connatix player on the web side, so it is as valid here as a
// hosted-platform URL.
const validateVideoUrlOrConnatixId = (value: unknown): true | string => {
  if (!value || typeof value !== "string") {
    return true;
  }

  if (
    isConnatixVideoId(value) ||
    isUrlOnSupportedPlatforms(value, SUPPORTED_VIDEO_PLATFORMS)
  ) {
    return true;
  }

  return `${unsupportedPlatformUrlMessage(SUPPORTED_VIDEO_PLATFORMS)}, or a bare Connatix video id`;
};

export const videoEmbed = defineType({
  type: "object",
  name: "videoEmbed",
  title: "Video Embed",
  icon: PlayIcon,
  fields: [
    defineField({
      type: "file",
      name: "file",
      title: "Video file",
      options: { accept: "video/*" },
    }),
    defineField({
      // Sanity's `url` type applies its own URL validation before this field's
      // custom rule, so use a string input to permit bare Connatix media ids.
      type: "string",
      name: "url",
      title: "Video URL or Connatix ID",
      description: `${supportedPlatformsDescription(SUPPORTED_VIDEO_PLATFORMS)}. Paste a bare Connatix video id to play it through the Connatix player.`,
      validation: (rule) =>
        rule.custom((value) => validateVideoUrlOrConnatixId(value)),
    }),
    videoOrientationField(),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      hasVideoFile(value) || hasVideoUrl(value)
        ? true
        : "Upload a video file or provide a video URL.",
    ),
  preview: {
    select: { title: "url", filename: "file.asset.originalFilename" },
  },
  components: {
    preview: VideoEmbedPreview,
  },
});
