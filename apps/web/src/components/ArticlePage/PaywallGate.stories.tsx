import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PaywallGate } from "./PaywallGate";
import { articleFixture } from "./article-template.mocks";

const meta = {
  title: "Article/Paywall Gate",
  component: PaywallGate,
} satisfies Meta<typeof PaywallGate>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    article: articleFixture,
    locked: true,
  },
};

export const Unlocked: Story = {
  args: {
    article: articleFixture,
    locked: false,
  },
};
