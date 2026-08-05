import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Slider } from "./slider";

const meta = {
  title: "Base Components/Slider",
  component: Slider,
  parameters: {
    docs: {
      description: {
        component:
          "Two-thumb range slider for selecting a bounded numeric range (e.g. the search results date filter). Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    minStepsBetweenThumbs: { control: "number" },
    defaultValue: { control: "object" },
    minThumbLabel: { control: "text" },
    maxThumbLabel: { control: "text" },
    disabled: { control: "boolean" },
    className: { table: { disable: true } },
  },
  args: {
    min: 1955,
    max: 2026,
    step: 1,
    minStepsBetweenThumbs: 1,
    defaultValue: [1990, 2010],
    minThumbLabel: "From year",
    maxThumbLabel: "To year",
  },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FullRange: Story = {
  args: {
    defaultValue: [1955, 2026],
  },
};

export const PartialRange: Story = {
  args: {
    defaultValue: [1996, 2004],
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};
