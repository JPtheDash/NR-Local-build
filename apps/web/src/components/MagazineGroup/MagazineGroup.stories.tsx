import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { MagazineGroupDisplay } from "./MagazineGroupDisplay";

const meta = {
  title: "Article/Magazine Group",
  component: MagazineGroupDisplay,
} satisfies Meta<typeof MagazineGroupDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    headingLabel: "In This Issue",
    coverImage: {
      src: "/avatar.jpg",
      alt: "April 2026 issue cover",
    },
    issueTitle: "April 2026",
    issueHref: "/magazine/april-2026",
    ctaLabel: "View the Issue",
  },
};
