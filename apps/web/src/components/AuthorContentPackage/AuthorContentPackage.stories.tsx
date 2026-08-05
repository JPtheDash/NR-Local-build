import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { useState } from "react";

import { AuthorContentPackage } from "@/components/AuthorContentPackage/AuthorContentPackage";
import { createAuthors } from "@/components/AuthorContentPackage/AuthorContentPackage.mocks";

const lazyLoadingTotal = 24;

const LazyLoadingDemo = (args: ComponentProps<typeof AuthorContentPackage>) => {
  const [authors, setAuthors] = useState(args.authors);
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = (count: number) => {
    setIsLoading(true);
    setTimeout(() => {
      setAuthors((loaded) => [
        ...loaded,
        ...createAuthors(count, loaded.length),
      ]);
      setIsLoading(false);
    }, 800);
  };

  return (
    <AuthorContentPackage
      {...args}
      authors={authors}
      hasMore={authors.length < lazyLoadingTotal}
      isLoading={isLoading}
      onLoadMore={loadMore}
    />
  );
};

const meta = {
  title: "Blocks/Author Content Package",
  component: AuthorContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Full-width author carousel with a section header, content-creator search, and carousel controls. Use the stories in the sidebar to preview desktop and mobile layouts.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    searchPath: { control: "text" },
    featuredAuthorIndex: { control: "number" },
    authors: { control: false },
    className: { control: "text" },
  },
  args: {
    authors: createAuthors(4),
    label: "our voices",
    searchPath: "/authors",
  },
} satisfies Meta<typeof AuthorContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
};

export const Mobile: Story = {
  globals: {
    viewport: { isRotated: false, value: "mobile" },
  },
};

export const ManyAuthors: Story = {
  args: {
    authors: createAuthors(8),
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
};

export const FeaturedAuthorStart: Story = {
  args: {
    authors: createAuthors(8),
    featuredAuthorIndex: 3,
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
};

export const FewAuthors: Story = {
  args: {
    authors: createAuthors(3),
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
};

export const FewAuthorsWithFeatured: Story = {
  args: {
    authors: createAuthors(3),
    featuredAuthorIndex: 2,
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
};

export const LazyLoading: Story = {
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
  render: (args) => <LazyLoadingDemo {...args} />,
};
