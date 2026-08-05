import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { StickyAdContentPackage } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import {
  makeStickyAdItem,
  mockStickyAdItems,
} from "@/components/StickyAdContentPackage/StickyAdContentPackage.mocks";

const packageArgs = {
  items: mockStickyAdItems,
  label: "Must Reads",
  topSpacing: true,
};

const meta = {
  title: "Blocks/Sticky Ad Content Package",
  component: StickyAdContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Article grid with a sticky right-rail ad on desktop and a breaker ad on mobile. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    topSpacing: { control: "boolean" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    items: { control: false },
  },
  args: packageArgs,
} satisfies Meta<typeof StickyAdContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: packageArgs,
  render: (args) => <StickyAdContentPackage {...args} />,
};

export const SingleRow: Story = {
  args: {
    ...packageArgs,
    items: mockStickyAdItems.slice(0, 3),
  },
  render: (args) => <StickyAdContentPackage {...args} />,
};

export const WithoutTopSpacing: Story = {
  args: {
    ...packageArgs,
    topSpacing: false,
  },
  render: (args) => <StickyAdContentPackage {...args} />,
};

export const WithoutBottomSpacing: Story = {
  args: {
    ...packageArgs,
    bottomSpacing: false,
  },
  render: (args) => <StickyAdContentPackage {...args} />,
};

export const MaxItems: Story = {
  args: {
    ...packageArgs,
    items: Array.from({ length: 15 }, (_, i) =>
      makeStickyAdItem(String(i + 1)),
    ),
  },
  render: (args) => <StickyAdContentPackage {...args} />,
};
