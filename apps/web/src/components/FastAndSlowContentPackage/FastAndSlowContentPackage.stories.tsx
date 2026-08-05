import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FastAndSlowContentPackage } from "@/components/FastAndSlowContentPackage/FastAndSlowContentPackage";
import type { FastAndSlowContentPackageProps } from "@/components/FastAndSlowContentPackage/FastAndSlowContentPackage";

const storyPlaceholderImage = (width: number, height: number, alt: string) => ({
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  alt,
  width,
  height,
});

const coverImage = storyPlaceholderImage(300, 400, "Magazine cover");
const articleImage = storyPlaceholderImage(500, 700, "Article portrait");
const landscapeImage = storyPlaceholderImage(640, 360, "Article landscape");
const thumbImage = (alt: string) => storyPlaceholderImage(80, 80, alt);

const mockAuthors = [
  {
    _id: "author-1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
] as const;

const magazineArticle = (
  title: string,
  href: string,
  image: ReturnType<typeof storyPlaceholderImage>,
) => ({
  title,
  href,
  authors: [...mockAuthors],
  image,
});

const magazineIssue = (
  issueDate: string,
  href: string,
  options?: Readonly<{
    isLatestIssue?: boolean;
    showViewIssueButton?: boolean;
  }>,
) => ({
  coverImage,
  issueDate,
  href,
  isLatestIssue: options?.isLatestIssue ?? false,
  showViewIssueButton: options?.showViewIssueButton ?? false,
});

const threeArticles = (
  prefix: string,
  image: ReturnType<typeof storyPlaceholderImage>,
) =>
  [
    magazineArticle(
      "Card Title Lorem Ipsum Dolor Sit Amet",
      `/articles/${prefix}-one`,
      image,
    ),
    magazineArticle(
      "Card Title Lorem Ipsum Dolor Sit Amet",
      `/articles/${prefix}-two`,
      image,
    ),
    magazineArticle(
      "Card Title Lorem Ipsum Dolor Sit Amet",
      `/articles/${prefix}-three`,
      image,
    ),
  ] as const;

const sharedPackageArgs = {
  archiveCta: {
    label: "Explore the Archive",
    href: "/magazine/archive",
  },
  cornerArticles: threeArticles("corner", landscapeImage),
  recommendedArticles: threeArticles(
    "rec",
    thumbImage("Recommended thumbnail"),
  ),
} satisfies Pick<
  FastAndSlowContentPackageProps,
  "archiveCta" | "cornerArticles" | "recommendedArticles"
>;

const issueAndArticleArgs: FastAndSlowContentPackageProps = {
  ...sharedPackageArgs,
  viewIssueLabel: "View The Issue",
  magazineIssues: [
    magazineIssue("April 2026", "/magazine/april-2026", {
      isLatestIssue: true,
      showViewIssueButton: true,
    }),
  ],
  magazineArticles: [
    magazineArticle(
      "Card Title Lorem Ipsum Dolor Sit Amet",
      "/articles/archive-feature",
      articleImage,
    ),
  ],
};

const twoIssueArgs: FastAndSlowContentPackageProps = {
  ...sharedPackageArgs,
  viewIssueLabel: "View The Issue",
  magazineIssues: [
    magazineIssue("April 2026", "/magazine/april-2026", {
      isLatestIssue: true,
      showViewIssueButton: true,
    }),
    magazineIssue("March 2026", "/magazine/march-2026", {
      showViewIssueButton: true,
    }),
  ],
  magazineArticles: [],
};

const twoArticleArgs: FastAndSlowContentPackageProps = {
  ...sharedPackageArgs,
  magazineIssues: [],
  magazineArticles: [
    magazineArticle(
      "Card Title Lorem Ipsum Dolor Sit Amet",
      "/articles/archive-one",
      articleImage,
    ),
    magazineArticle(
      "Card Title Lorem Ipsum Dolor Sit Amet",
      "/articles/archive-two",
      articleImage,
    ),
  ],
};

const meta = {
  title: "Blocks/Fast And Slow Content Package",
  component: FastAndSlowContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Magazine archive block with issue covers, featured articles, and recommended list. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  render: (args) => <FastAndSlowContentPackage {...args} />,
} satisfies Meta<typeof FastAndSlowContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OneIssueOneArticle: Story = {
  args: issueAndArticleArgs,
};

export const TwoIssues: Story = {
  args: twoIssueArgs,
};

export const TwoArticles: Story = {
  args: twoArticleArgs,
};
