import {
  DEFAULT_VIDEO_ORIENTATION,
  VIDEO_ORIENTATIONS,
} from "@nr/shared/video-orientation";
import { defineField } from "sanity";

/**
 * Orientation flag shared by the video content types. Vertical renders in a
 * 9:16 portrait frame; only the Aniview player produces a true vertical
 * experience today (see the AniviewPlayer component). Returns a fresh field so
 * schemas never share a mutable definition.
 */
export const videoOrientationField = () =>
  defineField({
    type: "string",
    name: "orientation",
    title: "Orientation",
    description: "Vertical renders in a 9:16 portrait frame.",
    options: {
      list: [...VIDEO_ORIENTATIONS],
      layout: "radio",
    },
    initialValue: DEFAULT_VIDEO_ORIENTATION,
  });
