import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleToolbar } from "./ArticleToolbar";

const meta = {
  title: "Article/Article Toolbar",
  component: ArticleToolbar,
} satisfies Meta<typeof ArticleToolbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    articleId: "article-2f6a1c9b",
    title: "An Example National Review Article",
    url: "https://www.nationalreview.com/2026/07/example-article",
    articlePath: "/politics/example-article",
    pdfDownloadUrl: null,
    pdfDownloadFileName: null,
  },
};

export const WithPdfDownload: Story = {
  args: {
    articleId: "article-2f6a1c9b",
    title: "An Example National Review Article",
    url: "https://www.nationalreview.com/2026/07/example-article",
    articlePath: "/politics/example-article",
    pdfDownloadUrl: "https://cdn.example.com/files/2026-07-issue.pdf",
    pdfDownloadFileName: "2026-07-issue.pdf",
  },
};
