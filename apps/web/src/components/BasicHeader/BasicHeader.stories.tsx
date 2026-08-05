import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";

const meta = {
  title: "Custom Components/Basic Header",
  component: BasicHeader,
} satisfies Meta<typeof BasicHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const Blue: Story = {
  args: {
    color: "blue",
  },
};

export const WithSubheading: Story = {
  args: {
    color: "blue",
    subheading: "A better way to keep up with the news.",
  },
};
