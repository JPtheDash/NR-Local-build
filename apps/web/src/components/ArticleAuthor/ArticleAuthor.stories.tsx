import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleAuthor } from "@/components/ArticleAuthor/ArticleAuthor";
import type { ArticleAuthorBio } from "@/components/ArticleAuthor/ArticleAuthor";

const sampleBio: ArticleAuthorBio = [
  {
    _type: "block",
    _key: "bio-1",
    style: "normal",
    children: [
      {
        _type: "span",
        _key: "bio-1-span",
        text: "Rebeccah Heinrichs is a senior fellow at the Hudson Institute and the director of Hudson’s Keystone Defense Initiative.",
      },
    ],
  },
];

const meta = {
  title: "Article/Article Author",
  component: ArticleAuthor,
  parameters: {
    docs: {
      description: {
        component:
          "Displays the article author's headshot, name, short bio, and a Follow/Following toggle.",
      },
    },
  },
  argTypes: {
    name: { control: "text" },
    href: { control: "text" },
    bio: { control: false },
    image: { control: false },
    src: { control: false },
    id: { control: "text" },
  },
  args: {
    name: "Rebeccah Heinrichs",
    firstName: "Rebeccah",
    lastName: "Heinrichs",
    href: "/author/rebeccah-heinrichs",
    bio: sampleBio,
    src: "/avatar.jpg",
    id: "123",
  },
} satisfies Meta<typeof ArticleAuthor>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
