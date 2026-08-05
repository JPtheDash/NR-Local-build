import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AniviewPlayer } from "./AniviewPlayer";

// The Aniview SDK is an external script that does not run in Storybook, so
// these stories exercise the component's props and framing rather than live
// playback. The bordered box stands in for the slot the player mounts into.
const meta = {
  title: "Aniview Player",
  component: AniviewPlayer,
  args: {
    url: "https://aniview.com/video/60d5e58543972f2377389576",
    title: "National Review video",
  },
  decorators: [
    (Story, context) => (
      <div
        className={
          context.args.orientation === "vertical"
            ? "aspect-9/16 w-64 border border-dashed"
            : "aspect-video w-full max-w-2xl border border-dashed"
        }
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AniviewPlayer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Hero: Story = {
  args: { variant: "hero", orientation: "horizontal" },
};

export const Card: Story = {
  args: { variant: "card", orientation: "vertical", autoPlay: true },
};

export const Inline: Story = {
  args: { variant: "inline", orientation: "horizontal" },
};

export const Vertical: Story = {
  args: { variant: "hero", orientation: "vertical" },
};
