import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { NotFoundPageDisplay } from "@/components/NotFoundPage/NotFoundPageDisplay";

const meta = {
  title: "Pages/Not Found Page",
  component: NotFoundPageDisplay,
  args: {
    heading: "We couldn't find that page",
    message:
      "The page you're looking for may have moved, or the link may be out of date.",
    homeLabel: "Back to the homepage",
  },
} satisfies Meta<typeof NotFoundPageDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
