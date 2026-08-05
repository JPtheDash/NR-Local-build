import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { RECOMMENDED_CARD_IMAGE_SIZE } from "@/lib/recombee/recommended-article";

import { ArticleRecommendationsRail } from "./ArticleRecommendationsRail";

const storyCardImage = {
  src: `https://placeholdit.com/${RECOMMENDED_CARD_IMAGE_SIZE}x${RECOMMENDED_CARD_IMAGE_SIZE}/dddddd/999999`,
  alt: "",
  width: RECOMMENDED_CARD_IMAGE_SIZE,
  height: RECOMMENDED_CARD_IMAGE_SIZE,
};

const meta = {
  title: "Article/Article Recommendations Rail",
  component: ArticleRecommendationsRail,
} satisfies Meta<typeof ArticleRecommendationsRail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    articles: [
      {
        title: "Card Title Lorem Ipsum Dolor Sit Amet",
        href: "/article/first-recommendation",
        image: storyCardImage,
        authors: [
          { _id: "a1", name: "First Last Name", href: "/author/first-last" },
        ],
      },
      {
        title: "The Fiscal Case for Border Security",
        href: "/article/fiscal-case",
        image: storyCardImage,
        authors: [
          { _id: "a2", name: "Jim Geraghty", href: "/author/jim-geraghty" },
        ],
      },
      {
        title: "What Happens Next in the Senate",
        href: "/article/senate-next",
        image: storyCardImage,
        authors: [
          {
            _id: "a3",
            name: "Audrey Fahlberg",
            href: "/author/audrey-fahlberg",
          },
        ],
      },
      {
        title: "A Better Way to Think About Tariffs",
        href: "/article/tariffs-better-way",
        image: storyCardImage,
      },
    ],
  },
  render: (args) => (
    <div className="w-75">
      <ArticleRecommendationsRail {...args} />
    </div>
  ),
};
