import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import { FeaturedHeroCard } from "@/components/FeaturedHeroCard/FeaturedHeroCard";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { singleBlockPortableText } from "@/lib/test/portable-text";

/**
 * Figma component frame widths for Storybook preview only.
 * FeaturedHeroCard is w-full; these constrain the canvas to match design review layouts.
 */
const featuredHeroStoryFrameWidth = {
  lg: "max-w-[636px]",
  sm: "max-w-[350px]",
} as const;

type FeaturedHeroCardStoryProps = ComponentProps<typeof FeaturedHeroCard>;

const renderFeaturedHeroInFrame = (args: FeaturedHeroCardStoryProps) => {
  const frameWidth =
    args.size === "sm"
      ? featuredHeroStoryFrameWidth.sm
      : featuredHeroStoryFrameWidth.lg;

  return (
    <div className={frameWidth}>
      <FeaturedHeroCard {...args} />
    </div>
  );
};

const authors: BylineAuthor[] = [
  {
    _id: "author-1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
];

const heroImage = {
  src: "/featured-hero.png",
  alt: "American flag draped against a blue sky",
  width: 604,
  height: 604,
};

const dek = singleBlockPortableText(
  "President Donald Trump's impact on the judiciary during his second term is developing much more slowly than it did in his first.",
);

const relatedStory = {
  title: "Barack Obama Is Still Annoying",
  href: "/articles/barack-obama",
  authors,
};

const meta = {
  title: "Cards/Featured Hero Card",
  component: FeaturedHeroCard,
  parameters: {
    docs: {
      description: {
        component:
          "Hero card for featured audio, video, or article content with optional dek, media badge, and related stories in lg and sm sizes. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["lg", "sm"] },
    imagePosition: { control: "select", options: ["above", "below"] },
    mediaType: {
      control: "select",
      options: ["article", "audio", "video"],
    },
    mediaDuration: { control: "text" },
    bylineLabel: {
      control: "select",
      options: ["writtenBy", "writtenAndNarratedBy", "by"],
    },
    title: { control: "text" },
    dek: { control: false },
    href: { control: "text" },
    className: { table: { disable: true } },
    authors: { control: false },
    image: { control: false },
    relatedStories: { control: false },
  },
  args: {
    title: "The Latest Outlook for Trump's Impact on the Judiciary",
    href: "/articles/trump-judiciary-outlook",
    dek,
    authors,
    image: heroImage,
    imagePosition: "below",
    mediaType: "audio",
    mediaDuration: "1:23",
    bylineLabel: "writtenAndNarratedBy",
    size: "lg",
    relatedStories: [relatedStory],
  },
} satisfies Meta<typeof FeaturedHeroCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: renderFeaturedHeroInFrame,
};

export const WithoutDek: Story = {
  args: {
    dek: undefined,
  },
  render: renderFeaturedHeroInFrame,
};

export const ImageAboveTitle: Story = {
  args: {
    imagePosition: "above",
  },
  render: renderFeaturedHeroInFrame,
};

export const MediaBadgeVideo: Story = {
  args: {
    mediaType: "video",
    mediaDuration: "11:30",
    bylineLabel: "writtenAndNarratedBy",
  },
  render: renderFeaturedHeroInFrame,
};

export const MediaBadgeAudio: Story = {
  args: {
    mediaType: "audio",
    mediaDuration: "1:23",
    bylineLabel: "writtenAndNarratedBy",
  },
  render: renderFeaturedHeroInFrame,
};

export const WrittenBy: Story = {
  args: {
    mediaType: "article",
    mediaDuration: undefined,
    bylineLabel: "writtenBy",
    relatedStories: undefined,
  },
  render: renderFeaturedHeroInFrame,
};

export const RelatedStory: Story = {
  args: {
    relatedStories: [relatedStory],
  },
  render: renderFeaturedHeroInFrame,
};

const relatedStoryTwo = {
  title: "Card Title Lorem Ipsum Dolor Sit Amet",
  href: "/articles/related-two",
  authors,
};

export const RelatedStoriesPair: Story = {
  args: {
    relatedStories: [relatedStory, relatedStoryTwo],
  },
  render: renderFeaturedHeroInFrame,
};

export const RelatedStoriesPairSmall: Story = {
  args: {
    size: "sm",
    relatedStories: [relatedStory, relatedStoryTwo],
  },
  render: renderFeaturedHeroInFrame,
};

export const SizeSmall: Story = {
  args: {
    size: "sm",
  },
  render: renderFeaturedHeroInFrame,
};
