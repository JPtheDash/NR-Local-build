import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PdfBundlePageContentDisplay } from "@/components/PdfBundlePage/PdfBundlePageContentDisplay";

const articleImage = (seed: string) => ({
  src: `https://picsum.photos/seed/${seed}/160/160`,
  alt: "",
  width: 160,
  height: 160,
});

const meta = {
  title: "PdfBundlePage/PdfBundlePageContentDisplay",
  component: PdfBundlePageContentDisplay,
  args: {
    articles: [
      {
        id: "article-1",
        title: "How the Cold War Reshaped the Conservative Movement",
        href: "/article/cold-war-conservative-movement",
        image: articleImage("bundle-1"),
        authors: [
          {
            _id: "person-1",
            name: "Jane Writer",
            href: "/author/jane-writer",
          },
        ],
      },
      {
        id: "article-2",
        title: "The Forgotten Budget Battles of the 1990s",
        href: "/article/budget-battles-1990s",
        image: articleImage("bundle-2"),
        authors: [
          {
            _id: "person-2",
            name: "John Columnist",
            href: "/author/john-columnist",
          },
        ],
      },
      {
        id: "article-3",
        title: "An Oral History of the Editorial Page",
        href: "/article/oral-history-editorial-page",
        image: articleImage("bundle-3"),
        authors: [],
      },
    ],
    recommId: "rec-storybook",
    title: "Your PDF article bundle",
    description:
      "A personalized collection of archival articles you haven't read, picked for the authors and topics you follow. Buy it once and keep it forever as a PDF.",
    articleCountLabel: "3 articles",
    emptyMessage:
      "We couldn't put a bundle together for you right now. Check back soon.",
  },
} satisfies Meta<typeof PdfBundlePageContentDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: {
    articles: [],
  },
};
