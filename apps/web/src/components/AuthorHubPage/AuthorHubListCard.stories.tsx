import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AuthorHubListCard } from "@/components/AuthorHubPage/AuthorHubListCard";

const meta = {
  title: "Cards/Author Hub List Card",
  component: AuthorHubListCard,
  parameters: {
    docs: {
      description: {
        component:
          "One row of the /authors directory: avatar, About the Author eyebrow, name linking to the bio page, short bio, and a follow action.",
      },
    },
  },
  argTypes: {
    authorId: { control: "text" },
    name: { control: "text" },
    href: { control: "text" },
    firstName: { control: "text" },
    lastName: { control: "text" },
    shortBio: { control: "text" },
    image: { control: false },
    className: { control: "text" },
  },
  args: {
    authorId: "person-1",
    name: "Rebeccah Heinrichs",
    href: "/authors/rebeccah-heinrichs",
    firstName: "Rebeccah",
    lastName: "Heinrichs",
    shortBio:
      "Rebeccah Heinrichs is a senior fellow at the Hudson Institute and the director of Hudson's Keystone Defense Initiative.",
    image: {
      src: "https://placeholdit.com/200x200/dddddd/999999",
    },
  },
} satisfies Meta<typeof AuthorHubListCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutHeadshot: Story = {
  args: { image: undefined },
};

export const WithoutBio: Story = {
  args: { shortBio: undefined },
};
