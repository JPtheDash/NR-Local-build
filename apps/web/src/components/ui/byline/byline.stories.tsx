import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Byline } from "@/components/ui/byline/byline";

const sampleAuthors = [
  {
    _id: "1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
] as const;

const fourAuthors = [
  {
    _id: "1",
    name: "Abigail Anthony",
    href: "/author/abigail-anthony",
  },
  {
    _id: "2",
    name: "Luther Ray Abel",
    href: "/author/luther-ray-abel",
  },
  {
    _id: "3",
    name: "Guy Denton",
    href: "/author/guy-denton",
  },
  {
    _id: "4",
    name: "Malia Marks",
    href: "/author/malia-marks",
  },
] as const;

const meta = {
  title: "Custom Components/Byline",
  component: Byline,
  parameters: {
    docs: {
      description: {
        component:
          "Author attribution line supporting any number of authors with optional intro text and profile links. Names wrap as inline text, separated by commas and a final 'and'. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    intro: { control: "text" },
    authors: { control: false },
    renderLinks: { control: "boolean" },
    className: { control: "text" },
  },
  args: {
    intro: "by",
    authors: [...sampleAuthors],
    renderLinks: true,
  },
} satisfies Meta<typeof Byline>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WrittenBy: Story = {
  args: {
    intro: "Written by",
  },
};

export const WrittenAndNarratedBy: Story = {
  args: {
    intro: "Written & Narrated by",
  },
};

export const TwoAuthors: Story = {
  args: {
    authors: [
      {
        _id: "1",
        name: "First Last Name",
        href: "/author/first-last-name",
      },
      {
        _id: "2",
        name: "Second Author",
        href: "/author/second-author",
      },
    ],
  },
};

export const ThreeAuthors: Story = {
  args: {
    authors: [
      {
        _id: "1",
        name: "First Last Name",
        href: "/author/first-last-name",
      },
      {
        _id: "2",
        name: "Second Author",
        href: "/author/second-author",
      },
      {
        _id: "3",
        name: "Third Author",
        href: "/author/third-author",
      },
    ],
  },
};

export const FourAuthors: Story = {
  args: {
    authors: [...fourAuthors],
  },
};

export const FourAuthorsInNarrowColumn: Story = {
  args: {
    authors: [...fourAuthors],
  },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
};

export const AuthorWithoutLinks: Story = {
  args: {
    renderLinks: false,
  },
};

export const NoIntro: Story = {
  args: {
    intro: undefined,
  },
};
