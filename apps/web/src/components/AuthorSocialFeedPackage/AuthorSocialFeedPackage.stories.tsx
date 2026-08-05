import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AuthorSocialFeedPackage } from "@/components/AuthorSocialFeedPackage/AuthorSocialFeedPackage";
import type { AuthorSocialFeedPost } from "@/components/AuthorSocialFeedPackage/AuthorSocialFeedPackage";

const mockPosts: AuthorSocialFeedPost[] = [
  {
    id: "post-1",
    variant: "post",
    platformId: "twitter",
    url: "https://x.com/NRO/status/1790000000000000000",
    postId: "1790000000000000000",
    fallbackLabel: "View this post on X",
  },
  {
    id: "post-2",
    variant: "post",
    platformId: "twitter",
    url: "https://x.com/NRO/status/1790000000000000001",
    postId: "1790000000000000001",
    fallbackLabel: "View this post on X",
  },
];

const meta = {
  title: "Blocks/Author Social Feed Package",
  component: AuthorSocialFeedPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Embedded social posts from the author's accounts, two-up on desktop. Posts render through the platform embed scripts.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    posts: { control: false },
    className: { control: "text" },
  },
  args: {
    label: "From Social",
    posts: mockPosts,
  },
} satisfies Meta<typeof AuthorSocialFeedPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FallbackLinks: Story = {
  args: {
    posts: [
      {
        id: "fallback-1",
        variant: "fallback",
        href: "https://x.com/NRO/status/1790000000000000000",
        label: "View this post on X",
      },
    ],
  },
};
