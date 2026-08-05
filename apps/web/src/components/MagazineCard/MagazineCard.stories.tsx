import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { MagazineCard } from "@/components/MagazineCard/MagazineCard";

const coverImage = {
  alt: "Magazine cover",
  src: "/avatar.jpg",
} as const;

const sampleAuthors = [
  {
    _id: "1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
] as const;

const LgWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="mx-auto max-w-[25.688rem]">{children}</div>
);

const MdWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="mx-auto max-w-75">{children}</div>
);

const SmWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="mx-auto max-w-[15.438rem]">{children}</div>
);

const meta = {
  title: "Cards/Magazine Card",
  component: MagazineCard,
  parameters: {
    docs: {
      description: {
        component:
          "Magazine cover card with primary, secondary, and image-only backgrounds in lg, md, and sm sizes. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    background: {
      control: "select",
      options: ["primary", "secondary", "image-only"],
    },
    eyebrow: { control: "text" },
    size: { control: "select", options: ["lg", "md", "sm"] },
    title: { control: "text" },
    authors: { control: false },
    className: { control: "text" },
    image: { control: false },
    link: { control: false },
  },
  args: {
    background: "secondary",
    size: "lg",
    title: "From the Earth to the Moon, and Back Again",
    authors: [...sampleAuthors],
    image: coverImage,
    link: {
      href: "/",
    },
  },
} satisfies Meta<typeof MagazineCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <LgWrapper>
      <MagazineCard {...args} />
    </LgWrapper>
  ),
};

export const Medium: Story = {
  args: {
    size: "md",
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
  render: (args) => (
    <MdWrapper>
      <MagazineCard {...args} />
    </MdWrapper>
  ),
};

export const Small: Story = {
  args: {
    size: "sm",
    title: "Card Title Lorem Ipsum Dolor Sit Amet",
  },
  render: (args) => (
    <SmWrapper>
      <MagazineCard {...args} />
    </SmWrapper>
  ),
};

export const PrimaryBackground: Story = {
  args: {
    background: "primary",
    title: "War of the Lawyers",
  },
  render: (args) => (
    <LgWrapper>
      <MagazineCard {...args} />
    </LgWrapper>
  ),
};

export const PrimaryBackgroundMedium: Story = {
  args: {
    background: "primary",
    size: "md",
    title: "War of the Lawyers",
  },
  render: (args) => (
    <MdWrapper>
      <MagazineCard {...args} />
    </MdWrapper>
  ),
};

export const PrimaryBackgroundSmall: Story = {
  args: {
    background: "primary",
    size: "sm",
    title: "War of the Lawyers",
  },
  render: (args) => (
    <SmWrapper>
      <MagazineCard {...args} />
    </SmWrapper>
  ),
};

export const ImageOnly: Story = {
  args: {
    background: "image-only",
    authors: undefined,
    title: "April 2026",
    eyebrow: "Latest Issue",
    cta: { label: "Explore the Archive", link: { href: "/archive" } },
  },
  render: (args) => (
    <LgWrapper>
      <MagazineCard {...args} />
    </LgWrapper>
  ),
};

export const ImageOnlyMedium: Story = {
  args: {
    background: "image-only",
    size: "md",
    authors: undefined,
    title: "April 2026",
    eyebrow: "Latest Issue",
    cta: { label: "Explore the Archive", link: { href: "/archive" } },
  },
  render: (args) => (
    <MdWrapper>
      <MagazineCard {...args} />
    </MdWrapper>
  ),
};

export const ImageOnlySmall: Story = {
  args: {
    background: "image-only",
    size: "sm",
    authors: undefined,
    title: "April 2026",
    eyebrow: "Latest Issue",
    cta: { label: "Explore the Archive", link: { href: "/archive" } },
  },
  render: (args) => (
    <SmWrapper>
      <MagazineCard {...args} />
    </SmWrapper>
  ),
};

export const ImageOnlyWithTitleLink: Story = {
  args: {
    background: "image-only",
    authors: undefined,
    title: "April 2026",
    eyebrow: "Latest Issue",
    link: { href: "/magazine/april-2026" },
  },
  render: (args) => (
    <LgWrapper>
      <MagazineCard {...args} />
    </LgWrapper>
  ),
};

export const ImageOnlyWithTitleLinkAndCta: Story = {
  args: {
    background: "image-only",
    authors: undefined,
    title: "April 2026",
    eyebrow: "Latest Issue",
    link: { href: "/magazine/april-2026" },
    cta: { label: "Explore the Archive", link: { href: "/archive" } },
  },
  render: (args) => (
    <LgWrapper>
      <MagazineCard {...args} />
    </LgWrapper>
  ),
};

export const WithoutLink: Story = {
  args: {
    link: undefined,
  },
  render: (args) => (
    <LgWrapper>
      <MagazineCard {...args} />
    </LgWrapper>
  ),
};

export const WithoutByline: Story = {
  args: {
    authors: undefined,
  },
  render: (args) => (
    <LgWrapper>
      <MagazineCard {...args} />
    </LgWrapper>
  ),
};
