import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import { Pagination } from "@/components/ui/pagination/pagination";

type PaginationStoryProps = {
  currentPage: number;
  totalPages: number;
};

export const PaginationStory = ({
  currentPage: currentPageArg,
  totalPages,
}: PaginationStoryProps) => {
  const [currentPage, setCurrentPage] = useState(currentPageArg);

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-4">
      <p
        aria-atomic="true"
        aria-live="polite"
        className="body-md-medium text-text-pagination-base-default"
        id="pagination-live"
      >
        Current page {currentPage} of {totalPages}
      </p>
      <Pagination
        aria-describedby="pagination-live"
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        totalPages={totalPages}
      />
    </div>
  );
};

const meta = {
  args: {
    currentPage: 1,
    totalPages: 24,
  },
  argTypes: {
    currentPage: {
      control: { type: "number", min: 1 },
    },
    totalPages: {
      control: { type: "number", min: 1, max: 500, step: 1 },
    },
  },
  component: PaginationStory,
  parameters: {
    docs: {
      description: {
        component:
          "Page navigation with previous and next controls, numbered pages, and ellipsis for long page ranges. Pair with a live region or aria-describedby to announce the current page. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  title: "Base Components/Pagination",
} satisfies Meta<typeof PaginationStory>;

export default meta;

type Story = StoryObj<typeof meta>;

const paginationStoryRender = (args: PaginationStoryProps) => (
  <PaginationStory
    key={`${String(args.totalPages)}-${String(args.currentPage)}`}
    currentPage={args.currentPage}
    totalPages={args.totalPages}
  />
);

export const Interactive: Story = {
  args: {
    currentPage: 5,
    totalPages: 24,
  },
  render: paginationStoryRender,
};

export const FirstPage: Story = {
  name: "First page",
  args: {
    currentPage: 1,
    totalPages: 12,
  },
  render: paginationStoryRender,
};

export const LastPage: Story = {
  name: "Last page",
  args: {
    currentPage: 12,
    totalPages: 12,
  },
  render: paginationStoryRender,
};

export const MiddlePage: Story = {
  name: "Middle page (ellipsis both sides)",
  args: {
    currentPage: 5,
    totalPages: 10,
  },
  render: paginationStoryRender,
};

export const ManyPages: Story = {
  name: "Many pages",
  args: {
    currentPage: 50,
    totalPages: 120,
  },
  render: paginationStoryRender,
};
