import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AuthorListCard } from "@/components/AuthorListCard/AuthorListCard";

/**
 * Figma component frame widths for Storybook preview only.
 * AuthorListCard is w-full; these constrain the canvas to match design review layouts.
 */
const LgWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="mx-auto max-w-[23.188rem]">{children}</div>
);

const SmWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="mx-auto max-w-81">{children}</div>
);

const sampleArticles = [
  {
    id: "democrats-bury-the-me-too-movement",
    title: "Democrats Bury the Me Too Movement",
    link: { href: "/article/democrats-bury-the-me-too-movement" },
    image: {
      src: "https://placeholdit.com/160x160/dddddd/999999",
      alt: "Article thumbnail",
      width: 80,
      height: 80,
    },
  },
  {
    id: "james-talarico-texas",
    title: "Does James Talarico Realize He's Running to Represent Texas?",
    link: { href: "/article/james-talarico-texas" },
    image: {
      src: "https://placeholdit.com/160x160/cccccc/888888",
      alt: "Article thumbnail",
      width: 80,
      height: 80,
    },
  },
  {
    id: "mangione-fans-press-pass",
    title: "Deranged Luigi Mangione Fans Exploit Mamdani's Press-Pass Laxity",
    link: { href: "/article/mangione-fans-press-pass" },
    image: {
      src: "https://placeholdit.com/160x160/eeeeee/aaaaaa",
      alt: "Article thumbnail",
      width: 80,
      height: 80,
    },
  },
];

const meta = {
  title: "Cards/Author List Card",
  component: AuthorListCard,
  parameters: {
    docs: {
      description: {
        component:
          "Author profile card with a follow action, optional podcast link, and the author's latest articles. Rendered in lg and sm sizes.",
      },
    },
  },
  argTypes: {
    name: { control: "text" },
    size: { control: "select", options: ["lg", "sm"] },
    featured: { control: "boolean" },
    articles: { control: false },
    className: { control: "text" },
    image: { control: false },
    link: { control: false },
    onFollowClick: { control: false },
    podcast: { control: false },
  },
  args: {
    name: "Caroline Downey",
    size: "lg",
    featured: false,
    image: { src: "/avatar.jpg", alt: "Caroline Downey" },
    podcast: {
      label: "Locked In",
      link: { href: "/podcasts/locked-in" },
    },
    link: { href: "/author/caroline-downey" },
    articles: sampleArticles,
  },
} satisfies Meta<typeof AuthorListCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <LgWrapper>
      <AuthorListCard {...args} />
    </LgWrapper>
  ),
};

export const Small: Story = {
  args: {
    size: "sm",
  },
  render: (args) => (
    <SmWrapper>
      <AuthorListCard {...args} />
    </SmWrapper>
  ),
};

export const Featured: Story = {
  args: {
    featured: true,
  },
  render: (args) => (
    <div className="mx-auto max-w-[24.188rem]">
      <AuthorListCard {...args} />
    </div>
  ),
};

export const WithoutPodcast: Story = {
  args: {
    podcast: undefined,
  },
  render: (args) => (
    <LgWrapper>
      <AuthorListCard {...args} />
    </LgWrapper>
  ),
};

export const WithImagelessArticle: Story = {
  args: {
    articles: [
      {
        id: "the-case-for-federalism",
        title: "The Case for Federalism in an Age of National Politics",
        link: { href: "/article/the-case-for-federalism" },
      },
      ...sampleArticles,
    ],
  },
  render: (args) => (
    <LgWrapper>
      <AuthorListCard {...args} />
    </LgWrapper>
  ),
};

export const WithInitialsFallback: Story = {
  args: {
    image: undefined,
  },
  render: (args) => (
    <LgWrapper>
      <AuthorListCard {...args} />
    </LgWrapper>
  ),
};
