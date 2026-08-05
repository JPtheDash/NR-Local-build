import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { GlobalNavigationAuthorItem } from "@/components/GlobalNavigation/GlobalNavigationAuthorItem";

const sampleAuthor = {
  firstName: "Rich",
  lastName: "Lowry",
  name: "Rich Lowry",
  href: "/authors/rich-lowry",
  imageUrl: "/avatar.jpg",
  imageAlt: "Rich Lowry",
};

const meta = {
  title: "Navigation/GlobalNavigationAuthorItem",
  component: GlobalNavigationAuthorItem,
  tags: ["autodocs"],
  argTypes: {
    author: { control: false },
  },
  args: {
    author: sampleAuthor,
  },
  render: (args) => <GlobalNavigationAuthorItem {...args} />,
} satisfies Meta<typeof GlobalNavigationAuthorItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithInitialsFallback: Story = {
  args: {
    author: {
      firstName: "Rich",
      lastName: "Lowry",
      name: "Rich Lowry",
      href: "/authors/rich-lowry",
    },
  },
};
