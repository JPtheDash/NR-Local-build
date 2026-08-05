import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TableOfContents } from "./table-of-contents";
import type { TableOfContentsLink } from "./table-of-contents-types";

const meta = {
  title: "Custom Components/Table of Contents",
  component: TableOfContents,
  parameters: {
    docs: {
      description: {
        component:
          "Generic, presentational list of links with a single expand/collapse toggle for the whole region (Radix Collapsible). Accepts nested links for indented sub-sections. `linked={false}` names the sections without linking, for pages where the targets aren't rendered.",
      },
    },
  },
} satisfies Meta<typeof TableOfContents>;

export default meta;

type Story = StoryObj<typeof meta>;

const items: TableOfContentsLink[] = [
  { type: "leaf", label: "Key Takeaways", href: "#key-takeaways" },
  {
    type: "leaf",
    label: "The Scale of the Problem",
    href: "#the-scale-of-the-problem",
  },
  {
    type: "leaf",
    label: "The Financial Cost to Taxpayers",
    href: "#the-financial-cost-to-taxpayers",
  },
  {
    type: "section",
    label: "Case Studies",
    href: "#case-studies",
    items: [
      { type: "leaf", label: "Georgia, 2020", href: "#georgia-2020" },
      { type: "leaf", label: "Arizona, 2022", href: "#arizona-2022" },
      { type: "leaf", label: "Pennsylvania, 2024", href: "#pennsylvania-2024" },
    ],
  },
  {
    type: "leaf",
    label: "What Current Law Says",
    href: "#what-current-law-says",
  },
  {
    type: "leaf",
    label: "What Needs to Happen Next",
    href: "#what-needs-to-happen-next",
  },
];

export const Default: Story = {
  args: {
    heading: "Table of Contents",
    items,
    linked: true,
    defaultOpen: true,
  },
};

export const Unlinked: Story = {
  args: {
    heading: "Table of Contents",
    items,
    linked: false,
    defaultOpen: true,
  },
};
