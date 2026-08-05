import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { KeyTakeaways } from "./KeyTakeaways";

const meta = {
  title: "Article/Key Takeaways",
  component: KeyTakeaways,
} satisfies Meta<typeof KeyTakeaways>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    whyThisMatters: [
      {
        _type: "block",
        _key: "intro",
        style: "normal",
        children: [
          {
            _type: "span",
            _key: "intro-span",
            text: "Here's why this story matters:",
            marks: [],
          },
        ],
        markDefs: [],
      },
      {
        _type: "block",
        _key: "li1",
        style: "normal",
        listItem: "bullet",
        level: 1,
        children: [
          {
            _type: "span",
            _key: "li1-span",
            text: "First takeaway",
            marks: [],
          },
        ],
        markDefs: [],
      },
      {
        _type: "block",
        _key: "li2",
        style: "normal",
        listItem: "bullet",
        level: 1,
        children: [
          {
            _type: "span",
            _key: "li2-span",
            text: "Second takeaway",
            marks: [],
          },
        ],
        markDefs: [],
      },
    ],
  },
};
