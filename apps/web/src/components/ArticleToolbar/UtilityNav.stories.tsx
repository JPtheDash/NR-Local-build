import type { Decorator, Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect } from "react";
import type { ReactNode } from "react";

import { UtilityNav } from "@/components/ArticleToolbar/UtilityNav";

// Viafoura only populates the count on a provisioned domain, so seed a sample.
const SampleCommentCount = ({
  children,
}: Readonly<{ children: ReactNode }>) => {
  useEffect(() => {
    for (const element of document.querySelectorAll("vf-conversations-count")) {
      element.textContent = "132";
    }
  }, []);

  return children;
};

const withSampleCommentCount: Decorator = (Story) => (
  <SampleCommentCount>
    <Story />
  </SampleCommentCount>
);

const meta = {
  title: "Article/Utility Nav",
  component: UtilityNav,
  decorators: [withSampleCommentCount],
  args: {
    articleId: "article-2f6a1c9b",
    title: "An Example National Review Article",
    url: "https://www.nationalreview.com/2026/07/example-article",
    pdfDownloadUrl: null,
    pdfDownloadFileName: null,
  },
} satisfies Meta<typeof UtilityNav>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithGiftPdfAndReadInApp: Story = {
  args: {
    articlePath: "/politics/an-example-article",
    pdfDownloadUrl: "#pdf",
    readInAppHref: "#read-in-app",
  },
};

export const WithUpgradeToListen: Story = {
  args: {
    articlePath: "/politics/an-example-article",
    pdfDownloadUrl: "#pdf",
    readInAppHref: "#read-in-app",
    upgradeToListenHref: "#listen",
  },
};
