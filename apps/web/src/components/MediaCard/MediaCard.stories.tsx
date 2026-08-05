/* eslint-disable better-tailwindcss/no-restricted-classes -- Pixel sizes are used for card previews, while cards otherwise are sized by their parent container */

import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Image } from "@/components/Image/Image";

import { MediaCard } from "./MediaCard";

/** CC0 sample video (Mozilla MDN interactive examples). */
const sampleVideoSrc =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const thumbnail = {
  alt: "Article Image",
  height: 533,
  src: "/avatar.jpg",
  width: 300,
};

const meta = {
  title: "Cards/Media Card",
  component: MediaCard,
  parameters: {
    docs: {
      description: {
        component:
          "Video card with thumbnail, duration badge, and inline player in lg through xs sizes and overlay or below title placement. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["lg", "md", "sm", "xs"] },
    titlePlacement: { control: "select", options: ["overlay", "below"] },
    initialState: { control: "select", options: ["idle", "playing", "paused"] },
    initialMuted: { control: "boolean" },
    videoTitle: { control: "text" },
    belowVideoTitle: { control: "text" },
    durationLabel: { control: "text" },
    videoSrc: { control: "text" },
    thumbnail: { control: false },
    headingTag: {
      control: "select",
      options: ["h2", "h3", "h4", "h5", "h6"],
    },
    mediaType: { control: "select", options: ["video", "audio"] },
    idleOverlay: {
      control: "select",
      options: ["duration-badge", "play-button"],
    },
    eyebrow: { control: "text" },
    titleHref: { control: "text" },
    avatars: { control: false },
    frameOverlaySlot: { control: false },
  },
  args: {
    belowVideoTitle: "The Iran War's Effect on Energy Prices",
    durationLabel: "11:30",
    headingTag: "h3",
    initialMuted: false,
    initialState: "idle",
    size: "md",
    thumbnail,
    titlePlacement: "overlay",
    videoSrc: sampleVideoSrc,
    videoTitle: "With the War in Iran, the Press Is Not the Story",
  },
} satisfies Meta<typeof MediaCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    size: "lg",
  },

  render: (args) => (
    <div className="w-159">
      <MediaCard {...args} />
    </div>
  ),
};

export const TitleBelowCard: Story = {
  args: {
    titlePlacement: "below",
  },
  render: (args) => (
    <div className="w-[264.667px]">
      <MediaCard {...args} />
    </div>
  ),
};

export const Large: Story = {
  args: {
    durationLabel: "11:30",
    size: "lg",
    thumbnail: {
      ...thumbnail,
      height: 795,
      width: 636,
    },
  },
  render: (args) => (
    <div className="w-159">
      <MediaCard {...args} />
    </div>
  ),
};

export const Medium: Story = {
  args: {
    size: "md",
  },
  render: (args) => (
    <div className="w-[264.667px]">
      <MediaCard {...args} />
    </div>
  ),
};

export const Small: Story = {
  args: {
    size: "sm",
  },
  render: (args) => (
    <div className="w-61.75">
      <MediaCard {...args} />
    </div>
  ),
};

export const XSmall: Story = {
  args: {
    size: "xs",
  },
  render: (args) => (
    <div className="w-61.75">
      <MediaCard {...args} />
    </div>
  ),
};

export const Playing: Story = {
  args: {
    initialState: "playing",
  },
  render: (args) => (
    <div className="w-[264.667px]">
      <MediaCard {...args} />
    </div>
  ),
};

export const PlayingPaused: Story = {
  args: {
    initialState: "paused",
  },
  render: (args) => (
    <div className="w-[264.667px]">
      <MediaCard {...args} />
    </div>
  ),
};

export const PlayingMuted: Story = {
  args: {
    initialMuted: true,
    initialState: "playing",
  },
  render: (args) => (
    <div className="w-[264.667px]">
      <MediaCard {...args} />
    </div>
  ),
};

export const PlayerControls: Story = {
  parameters: {
    backgrounds: { default: "dark" },
    docs: {
      description: {
        story:
          "Media player controls aligned to the Figma Player spec (node 19041:5046).",
      },
    },
  },
  args: {
    initialState: "paused",
  },
  decorators: [
    (Story) => (
      <div className="bg-bg-base-primary w-[264.667px]">
        <Story />
      </div>
    ),
  ],
  render: (args) => <MediaCard {...args} />,
};

export const EpisodeCard: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Episode card configuration: audio duration badge and avatars overlaid on the frame, eyebrow and linked title below. The frame plays inline; the title navigates.",
      },
    },
  },
  args: {
    avatars: [
      { alt: "First Host", src: "/avatar.jpg" },
      { alt: "Second Host", src: "/avatar.jpg" },
    ],
    belowVideoTitle: "The Nonexistent Cease-Fire",
    eyebrow: "The McCarthy Report",
    mediaType: "audio",
    size: "xs",
    titleHref: "/podcasts/the-mccarthy-report/the-nonexistent-cease-fire",
    titlePlacement: "below",
  },
  render: (args) => (
    <div className="w-[300px]">
      <MediaCard {...args} />
    </div>
  ),
};

export const PlayButtonOverlay: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Hero configuration: circular play button instead of the duration badge, with optional artwork overlaid via frameOverlaySlot.",
      },
    },
  },
  args: {
    frameClassName: "aspect-160/90 p-5 lg:p-8",
    frameOverlaySlot: (
      <span className="border-border-base-primary pointer-events-none absolute top-8 left-8 z-20 hidden size-20 border-4 lg:block">
        <Image
          alt=""
          className="size-full object-cover"
          height={72}
          src="/avatar.jpg"
          width={72}
        />
      </span>
    ),
    idleOverlay: "play-button",
    titlePlacement: "overlay",
    videoTitle: "Do We Have a Deal?",
  },
  render: (args) => (
    <div className="w-160">
      <MediaCard {...args} />
    </div>
  ),
};

export const YouTubeEmbed: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Hosted-platform URLs (YouTube/Vimeo) play in an embedded platform player instead of the native video element.",
      },
    },
  },
  args: {
    videoSrc: "https://www.youtube.com/watch?v=BqdeT3WNOSI",
  },
  render: (args) => (
    <div className="w-160">
      <MediaCard {...args} />
    </div>
  ),
};

export const Hover: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Hover the card to see underline styles on titles (CSS group-hover).",
      },
    },
  },
  render: (args) => (
    <div className="w-[264.667px]">
      <MediaCard {...args} />
    </div>
  ),
};
