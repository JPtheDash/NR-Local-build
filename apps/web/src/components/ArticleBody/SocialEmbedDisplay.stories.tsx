import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SocialEmbedDisplay } from "./SocialEmbedDisplay";

const meta = {
  title: "Article Body/Social Embed",
  component: SocialEmbedDisplay,
} satisfies Meta<typeof SocialEmbedDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Post: Story = {
  args: {
    variant: "post",
    platformId: "twitter",
    url: "https://x.com/Interior/status/463440424141459456",
    postId: "463440424141459456",
    fallbackLabel: "View this post on X",
  },
};

export const Facebook: Story = {
  args: {
    variant: "facebook",
    src: "https://www.facebook.com/plugins/post.php?href=https%3A%2F%2Fwww.facebook.com%2F20531316728%2Fposts%2F10154009990506729&show_text=true&width=500",
    title: "Facebook post",
  },
};

export const Fallback: Story = {
  args: {
    variant: "fallback",
    href: "https://x.com/Interior",
    label: "View this post on X",
  },
};
