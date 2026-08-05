/** Vertical renders in a 9:16 portrait frame; horizontal in 16:9. */
export const VIDEO_ORIENTATIONS = [
  { title: "Horizontal", value: "horizontal" },
  { title: "Vertical", value: "vertical" },
] as const;

export type VideoOrientation = (typeof VIDEO_ORIENTATIONS)[number]["value"];

export const DEFAULT_VIDEO_ORIENTATION =
  "horizontal" satisfies VideoOrientation;
