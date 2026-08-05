import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { HighDensityContentPackage } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import {
  createCardListColumn,
  createFeaturedColumn,
  createMediaColumn,
} from "./HighDensityContentPackage.mocks";

const packageArgs = {
  label: "the latest",
  columns: [
    createFeaturedColumn("column-one", 3),
    createCardListColumn("column-two", 4),
    createMediaColumn(),
    createCardListColumn("column-four", 4),
  ] as const,
  topSpacing: true,
};

const meta = {
  title: "Blocks/High Density Content Package",
  component: HighDensityContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Four-column editorial layout where each column renders based on its Sanity slot type: small card list, video card, or standard featured column.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    topSpacing: { control: "boolean" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    columns: { control: false },
  },
  args: packageArgs,
} satisfies Meta<typeof HighDensityContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: packageArgs,
  render: (args) => <HighDensityContentPackage {...args} />,
};

export const WithoutTopSpacing: Story = {
  args: {
    ...packageArgs,
    topSpacing: false,
  },
  render: (args) => <HighDensityContentPackage {...args} />,
};

export const Content: Story = {
  args: {
    ...packageArgs,
    columns: [
      createCardListColumn("column-one", 4),
      createFeaturedColumn("column-two", 3),
      createFeaturedColumn("column-three", 3),
      createCardListColumn("column-four", 4),
    ],
  },
  render: (args) => <HighDensityContentPackage {...args} />,
};
