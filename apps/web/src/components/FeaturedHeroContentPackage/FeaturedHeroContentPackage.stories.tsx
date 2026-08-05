import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FeaturedHeroContentPackage } from "@/components/FeaturedHeroContentPackage/FeaturedHeroContentPackage";
import type { FeaturedHeroContentPackageProps } from "@/components/FeaturedHeroContentPackage/FeaturedHeroContentPackage";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { singleBlockPortableText } from "@/lib/test/portable-text";

const authors: BylineAuthor[] = [
  {
    _id: "author-1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
];

const storyDecorativeImage = (width: number, height: number) => ({
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  width,
  height,
});

const storyPlaceholderImage = (width: number, height: number, alt: string) => ({
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  alt,
  width,
  height,
});

const heroImage = storyPlaceholderImage(
  604,
  604,
  "Square placeholder for featured hero",
);

const standardCardImageOne = storyPlaceholderImage(
  500,
  700,
  "Portrait placeholder for standard card one",
);

const standardCardImageTwo = storyPlaceholderImage(
  640,
  360,
  "Landscape placeholder for standard card two",
);

const recommendedThumb = (alt: string) => storyPlaceholderImage(80, 80, alt);

const packageArgs: FeaturedHeroContentPackageProps = {
  hero: {
    title: "The Latest Outlook for Trump's Impact on the Judiciary",
    href: "/articles/trump-judiciary-outlook",
    dek: singleBlockPortableText(
      "President Donald Trump's impact on the judiciary during his second term is developing much more slowly than it did in his first.",
    ),
    mobileDek: singleBlockPortableText(
      "Trump's judiciary impact is developing slowly this term.",
    ),
    authors,
    image: heroImage,
    mediaType: "audio",
    mediaDuration: "1:23",
    bylineLabel: "writtenAndNarratedBy",
    relatedStories: [
      {
        title: "Barack Obama Is Still Annoying",
        href: "/articles/barack-obama",
        authors,
      },
    ],
  },
  standardCards: [
    {
      title: "Card Title Lorem Ipsum Dolor Sit Amet",
      authors,
      link: { href: "/articles/standard-one" },
      image: standardCardImageOne,
    },
    {
      title: "Card Title Lorem Ipsum Dolor Sit Amet",
      authors,
      link: { href: "/articles/standard-two" },
      image: standardCardImageTwo,
    },
  ],
  recommendedCards: [
    {
      title: "Card Title Lorem Ipsum Dolor Sit Amet",
      authors,
      link: { href: "/articles/rec-one" },
      image: recommendedThumb("Recommended story thumbnail one"),
    },
    {
      title: "Card Title Lorem Ipsum Dolor Sit Amet",
      authors,
      link: { href: "/articles/rec-two" },
      image: recommendedThumb("Recommended story thumbnail two"),
    },
    {
      title: "Card Title Lorem Ipsum Dolor Sit Amet",
      authors,
      link: { href: "/articles/rec-three" },
      image: recommendedThumb("Recommended story thumbnail three"),
    },
    {
      title: "Card Title Lorem Ipsum Dolor Sit Amet",
      authors,
      link: { href: "/articles/rec-four" },
      image: recommendedThumb("Recommended story thumbnail four"),
    },
  ],
  feed: {
    label: "My Feed",
    href: "/feed",
  },
  subscriptionCta: {
    text: "A better way to keep up with the news.",
    image: storyDecorativeImage(172, 191),
    cta: {
      label: "Subscribe for $2 a week",
      href: "/subscribe",
    },
  },
};

const meta = {
  title: "Blocks/Featured Hero Content Package",
  component: FeaturedHeroContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Homepage content block combining a featured hero, standard cards, a recommended list, and a feed link.",
      },
    },
  },
  args: packageArgs,
} satisfies Meta<typeof FeaturedHeroContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <FeaturedHeroContentPackage {...args} />,
};
