import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ExpandableArticleListCard } from "@/components/ExpandableArticleListCard/ExpandableArticleListCard";
import type { ExpandArticleBodyAction } from "@/components/ExpandableArticleListCard/ExpandableArticleListCard";

const expandedBody = (
  <div className="flex flex-col gap-6">
    <p className="body-md-regular">
      Giving only a week&rsquo;s notice, the UAE will be quitting OPEC after 60
      years. The news is not entirely a surprise: the UAE had long felt
      constrained by Saudi-policed production quotas.
    </p>
    <p className="body-md-regular">
      The experience of coming under fire from Iran, a fellow OPEC member, might
      well have soured it still further on membership. Abu Dhabi has been
      pushing for a higher production baseline for years.
    </p>
  </div>
);

const defaultExpandAction: ExpandArticleBodyAction = () =>
  Promise.resolve(expandedBody);

const failingExpandAction: ExpandArticleBodyAction = () =>
  Promise.reject(new Error("Expansion failed"));

const meta = {
  title: "Components/ExpandableArticleListCard",
  component: ExpandableArticleListCard,
  argTypes: {
    articleId: { control: "text" },
    title: { control: "text" },
    href: { control: "text" },
    eyebrow: { control: "text" },
    excerpt: { control: "text" },
    publishedAt: { control: "text" },
  },
  args: {
    articleId: "article-1",
    title: "OPEC: UAExit",
    href: "/the-corner/opec-uaexit",
    eyebrow: "NR Plus",
    excerpt:
      "Giving only a week's notice, the UAE will be quitting OPEC after 60 years. The news is not entirely a surprise, the UAE had long felt constrained by Saudi-policed production quotas, and the experience of coming under fire from Iran, a fellow OPEC member, might well have soured it still further on membership.",
    authors: [
      {
        _id: "person-1",
        name: "Andrew Stuttaford",
        href: "/authors/andrew-stuttaford",
      },
    ],
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    image: {
      src: "https://picsum.photos/seed/nr-expandable/308/308",
      alt: "Cargo ships in the Persian Gulf",
      width: 308,
      height: 308,
    },
    expandAction: defaultExpandAction,
  },
} satisfies Meta<typeof ExpandableArticleListCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutImage: Story = {
  args: { image: undefined },
};

export const WithoutExcerpt: Story = {
  args: { excerpt: undefined },
};

export const ExpandFails: Story = {
  args: {
    expandAction: failingExpandAction,
  },
};
