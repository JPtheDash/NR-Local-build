import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Tabs } from "@/components/Tabs/Tabs";
import type { TabItem } from "@/components/Tabs/Tabs";
import { DiamondIcon } from "@/components/icons/diamond";

const defaultItems = [
  { value: "tab-1", label: "Tab Label", content: "Panel content for tab 1" },
  { value: "tab-2", label: "Tab Label", content: "Panel content for tab 2" },
  { value: "tab-3", label: "Tab Label", content: "Panel content for tab 3" },
] as const satisfies readonly TabItem[];

const rectangularItems = [
  {
    value: "all",
    label: "All",
    content: "Panel content for All",
    compact: true,
  },
  {
    value: "the-editors",
    label: "The Editors",
    content: "Panel content for The Editors",
    image: "https://placeholdit.com/40x40",
  },
  {
    value: "charles-cw-cooke",
    label: "Charles C.W. Cooke",
    content: "Panel content for Charles C.W. Cooke",
    image: "https://placeholdit.com/40x40",
  },
  {
    value: "the-mccarthy-report",
    label: "The McCarthy Report",
    content: "Panel content for The McCarthy Report",
    image: "https://placeholdit.com/40x40",
  },
  {
    value: "capital-record",
    label: "Capital Record",
    content: "Panel content for Capital Record",
    image: "https://placeholdit.com/40x40",
  },
  {
    value: "political-beats",
    label: "Political Beats",
    content: "Panel content for Political Beats",
    image: "https://placeholdit.com/40x40",
  },
  {
    value: "locked-in-with-caroline-downey",
    label: "Locked In With Caroline Downey",
    content: "Panel content for Locked In With Caroline Downey",
  },
] as const satisfies readonly TabItem[];

const itemsWithIcons = [
  {
    value: "tab-1",
    label: "Tab Label",
    content: "Panel content for tab 1",
    iconBefore: <DiamondIcon />,
    iconAfter: <DiamondIcon />,
  },
  {
    value: "tab-2",
    label: "Tab Label",
    content: "Panel content for tab 2",
    iconBefore: <DiamondIcon />,
    iconAfter: <DiamondIcon />,
  },
  {
    value: "tab-3",
    label: "Tab Label",
    content: "Panel content for tab 3",
    iconBefore: <DiamondIcon />,
    iconAfter: <DiamondIcon />,
  },
] as const satisfies readonly TabItem[];

const meta = {
  title: "Base Components/Tabs",
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          "Accessible tab list and panels built on Radix, with optional icons and manual or automatic activation. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    items: { control: false },
    defaultValue: { control: "text" },
    value: { control: "text" },
    activationMode: {
      control: "select",
      options: ["automatic", "manual"],
    },
    variant: {
      control: "select",
      options: ["round", "rectangular", "underline"],
    },
    onValueChange: { table: { disable: true } },
    className: { table: { disable: true } },
    listClassName: { table: { disable: true } },
    panelClassName: { table: { disable: true } },
  },
  args: {
    items: defaultItems,
    defaultValue: "tab-1",
    activationMode: "manual",
  },
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcons: Story = {
  args: {
    items: itemsWithIcons,
    defaultValue: "tab-1",
  },
};

export const Rectangular: Story = {
  args: {
    items: rectangularItems,
    defaultValue: "all",
    variant: "rectangular",
  },
};

export const Underline: Story = {
  args: {
    variant: "underline",
    listLabel: "Feed sections",
    items: [
      { value: "your-feed", label: "Your Feed", content: "Your feed stories" },
      { value: "the-latest", label: "The Latest", content: "Latest stories" },
      { value: "saved", label: "Saved Articles", content: "Saved stories" },
    ],
    defaultValue: "your-feed",
  },
};
