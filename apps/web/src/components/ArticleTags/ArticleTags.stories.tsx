import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleTags } from "@/components/ArticleTags/ArticleTags";
import type { ArticleTagsItem } from "@/components/ArticleTags/ArticleTags";

const tags: ArticleTagsItem[] = [
  {
    id: "election-integrity",
    label: "Election Integrity",
    href: "/tags/election-integrity",
  },
  { id: "voter-fraud", label: "Voter Fraud", href: "/tags/voter-fraud" },
  {
    id: "election-reform",
    label: "Election Reform",
    href: "/tags/election-reform",
  },
  { id: "policy", label: "Policy", href: "/tags/policy" },
  {
    id: "voting-rights",
    label: "Voting Rights",
    href: "/tags/voting-rights",
  },
  { id: "democracy", label: "Democracy", href: "/tags/democracy" },
  {
    id: "election-security",
    label: "Election Security",
    href: "/tags/election-security",
  },
];

const tagsWithoutHref: ArticleTagsItem[] = tags.map((tag) => ({
  ...tag,
  href: undefined,
}));

const meta = {
  title: "Article/Article Tags",
  component: ArticleTags,
  parameters: {
    docs: {
      description: {
        component:
          "Section heading plus a wrapped list of tag pills. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    tags: { control: "object" },
  },
} satisfies Meta<typeof ArticleTags>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tags,
  },
};

export const LinksOnly: Story = {
  args: {
    tags: tagsWithoutHref,
  },
};
