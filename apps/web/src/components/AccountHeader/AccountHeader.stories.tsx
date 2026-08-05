import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AccountHeader, AccountHeaderDivider } from "./AccountHeader";

const meta = {
  title: "Pages/Account Header",
  component: AccountHeader,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Account page header with logo and optional link to home, plus a standalone divider variant. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    linkToHome: { control: "boolean" },
  },
} satisfies Meta<typeof AccountHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutHomeLink: Story = {
  args: { linkToHome: false },
};

export const DividerOnly: StoryObj<typeof AccountHeaderDivider> = {
  render: (args) => <AccountHeaderDivider {...args} />,
};
