import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AuthorHeader } from "@/components/AuthorHeader/AuthorHeader";

import {
  mockFullBio,
  mockSections,
  mockShortBio,
  mockSocialLinks,
} from "./AuthorHeader.mocks";

const meta = {
  title: "Blocks/Author Header",
  component: AuthorHeader,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Dark author-page hero: name, follow button, social profile links, expandable bio, circular headshot, and an in-page section sub-nav.",
      },
    },
  },
  argTypes: {
    name: { control: "text" },
    authorId: { control: "text" },
    headshot: { control: false },
    shortBio: { control: false },
    bio: { control: false },
    socialLinks: { control: false },
    sections: { control: false },
    className: { control: "text" },
  },
  args: {
    authorId: "person-1",
    name: "Charles C. W. Cooke",
    shortBio: mockShortBio,
    bio: mockFullBio,
    socialLinks: mockSocialLinks,
    sections: mockSections,
  },
} satisfies Meta<typeof AuthorHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutFullBio: Story = {
  args: { bio: undefined },
};

export const WithoutSocialLinks: Story = {
  args: { socialLinks: [] },
};
