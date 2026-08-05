import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleInlineRecirculation } from "./ArticleInlineRecirculation";

const meta = {
  title: "Article Body/Article Inline Recirculation",
  component: ArticleInlineRecirculation,
} satisfies Meta<typeof ArticleInlineRecirculation>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    articles: [
      {
        _id: "related-1",
        title: "The Case for Missile Defense",
        href: "/article/the-case-for-missile-defense",
        authors: [
          {
            _id: "author-1",
            name: "Rebeccah Heinrichs",
            href: "/author/rebeccah-heinrichs",
          },
        ],
        image: {
          src: "https://placeholdit.com/400x225/dddddd/999999",
          alt: "A missile defense radar installation",
          width: 400,
          height: 225,
        },
      },
      {
        _id: "related-2",
        title: "Why Alliances Still Matter",
        href: "/article/why-alliances-still-matter",
        authors: [
          {
            _id: "author-2",
            name: "Jay Nordlinger",
            href: "/author/jay-nordlinger",
          },
        ],
        image: {
          src: "https://placeholdit.com/400x225/dddddd/999999",
          alt: "Diplomats seated around a conference table",
          width: 400,
          height: 225,
        },
      },
    ],
  },
};
