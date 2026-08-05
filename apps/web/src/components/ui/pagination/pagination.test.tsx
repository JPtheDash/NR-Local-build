import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, test } from "vitest";

import type { PaginationProps } from "@/components/ui/pagination/pagination";
import { Pagination } from "@/components/ui/pagination/pagination";
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationRoot,
} from "@/components/ui/pagination/pagination-components";

const PaginationOnPageChangeHarness = () => {
  const [page, setPage] = useState(2);
  return (
    <Pagination currentPage={page} onPageChange={setPage} totalPages={5} />
  );
};

describe("Pagination", () => {
  test("exposes a named navigation landmark when using getPageHref", () => {
    const { container } = render(
      <Pagination
        currentPage={1}
        getPageHref={(page) => `/items?page=${String(page)}`}
        totalPages={3}
      />,
    );

    expect(
      within(container).getByRole("navigation", { name: "Pagination" }),
    ).toBeInTheDocument();
  });

  test("renders page links when getPageHref is provided", () => {
    const { container } = render(
      <Pagination
        currentPage={2}
        getPageHref={(page) => `/items?page=${String(page)}`}
        totalPages={5}
      />,
    );

    const scope = within(container);
    expect(scope.getByRole("link", { name: "3" })).toHaveAttribute(
      "href",
      "/items?page=3",
    );
    expect(scope.queryByRole("button", { name: "3" })).not.toBeInTheDocument();
  });

  test("renders buttons and calls onPageChange when provided", async () => {
    const user = userEvent.setup();
    let page = 2;
    const onPageChange = (nextPage: number) => {
      page = nextPage;
    };

    const { container, rerender } = render(
      <Pagination
        currentPage={page}
        onPageChange={onPageChange}
        totalPages={5}
      />,
    );

    const scope = within(container);
    await user.click(scope.getByRole("button", { name: "3" }));
    expect(page).toBe(3);

    rerender(
      <Pagination
        currentPage={page}
        onPageChange={onPageChange}
        totalPages={5}
      />,
    );
    const activePageButton = scope.getByRole("button", { name: "3" });
    expect(activePageButton).toHaveAttribute("aria-current", "page");
    expect(activePageButton).toHaveAttribute("aria-disabled", "true");
  });

  test("keeps focus on the page control when it becomes the active page (NR-110)", async () => {
    const user = userEvent.setup();

    const { container } = render(<PaginationOnPageChangeHarness />);
    const scope = within(container);

    const pageThreeButton = scope.getByRole("button", { name: "3" });
    pageThreeButton.focus();
    await user.click(pageThreeButton);

    const activePageThreeButton = scope.getByRole("button", { name: "3" });
    expect(activePageThreeButton).toBe(pageThreeButton);
    expect(activePageThreeButton).toHaveFocus();
    expect(document.body).not.toHaveFocus();
  });

  test("keeps focus on Previous when it becomes disabled (NR-110)", async () => {
    const user = userEvent.setup();

    const { container } = render(<PaginationOnPageChangeHarness />);
    const scope = within(container);

    const previousButton = scope.getByRole("button", {
      name: "Go to previous page",
    });
    previousButton.focus();
    await user.click(previousButton);

    const disabledPreviousButton = scope.getByRole("button", {
      name: "Previous page (unavailable)",
    });
    expect(disabledPreviousButton).toBe(previousButton);
    expect(disabledPreviousButton).toHaveFocus();
    expect(document.body).not.toHaveFocus();
  });

  test("throws when neither onPageChange nor getPageHref is provided", () => {
    const invalidProps = {
      currentPage: 1,
      totalPages: 3,
    } as PaginationProps;

    expect(() => render(<Pagination {...invalidProps} />)).toThrow(
      "Pagination requires either onPageChange or getPageHref.",
    );
  });

  test("throws when both onPageChange and getPageHref are provided", () => {
    const invalidProps = {
      currentPage: 1,
      getPageHref: (page: number) => `?page=${String(page)}`,
      onPageChange: () => {},
      totalPages: 3,
    } as unknown as PaginationProps;

    expect(() => render(<Pagination {...invalidProps} />)).toThrow(
      "Pagination accepts either onPageChange or getPageHref, not both.",
    );
  });
});

describe("PaginationRoot", () => {
  test("renders navigation landmark with an accessible name", () => {
    const { container } = render(
      <PaginationRoot>
        <PaginationContent>
          <PaginationItem>
            <button type="button">1</button>
          </PaginationItem>
        </PaginationContent>
      </PaginationRoot>,
    );

    expect(
      within(container).getByRole("navigation", { name: "Pagination" }),
    ).toBeInTheDocument();
  });

  test("renders the page list with role=list", () => {
    const { container } = render(
      <PaginationRoot>
        <PaginationContent>
          <PaginationItem>
            <button type="button">1</button>
          </PaginationItem>
        </PaginationContent>
      </PaginationRoot>,
    );

    expect(within(container).getByRole("list")).toBeInTheDocument();
  });
});

describe("PaginationEllipsis", () => {
  test("hides itself from assistive technology", () => {
    render(<PaginationEllipsis data-testid="ellipsis" />);

    const ellipsis = screen.getByTestId("ellipsis");
    expect(ellipsis).toHaveAttribute("aria-hidden", "true");
  });
});

describe("PaginationLink", () => {
  test("renders the active page as a persistent, non-interactive button", () => {
    const { container } = render(<PaginationLink isActive>2</PaginationLink>);

    const activeButton = within(container).getByRole("button", {
      name: "2",
    });
    expect(activeButton).toHaveAttribute("aria-current", "page");
    expect(activeButton).toHaveAttribute("aria-disabled", "true");
    expect(activeButton).toHaveAttribute("tabindex", "-1");
  });

  test("renders the active page as a persistent, non-interactive anchor when href is provided", () => {
    const { container } = render(
      <PaginationLink href="/articles?page=2" isActive>
        2
      </PaginationLink>,
    );

    const activeLink = within(container).getByRole("link", { name: "2" });
    expect(activeLink).toHaveAttribute("href", "/articles?page=2");
    expect(activeLink).toHaveAttribute("aria-current", "page");
    expect(activeLink).toHaveAttribute("aria-disabled", "true");
    expect(activeLink).toHaveAttribute("tabindex", "-1");
  });

  test("renders inactive pages as anchors when href is provided", () => {
    const { container } = render(
      <PaginationLink href="/articles?page=3">3</PaginationLink>,
    );

    const link = within(container).getByRole("link", { name: "3" });
    expect(link).toHaveAttribute("href", "/articles?page=3");
    expect(link).not.toHaveAttribute("aria-current");
  });

  test("renders inactive pages as buttons when href is omitted", () => {
    const { container } = render(
      <PaginationLink onClick={() => {}}>3</PaginationLink>,
    );

    expect(
      within(container).getByRole("button", { name: "3" }),
    ).toHaveAttribute("type", "button");
  });
});

describe("PaginationPrevious", () => {
  test("renders disabled state as a persistent, non-interactive button", () => {
    const { container } = render(<PaginationPrevious disabled />);

    const disabledButton = within(container).getByRole("button", {
      name: "Previous page (unavailable)",
    });
    expect(disabledButton).toHaveAttribute("aria-disabled", "true");
    expect(disabledButton).toHaveAttribute("tabindex", "-1");
  });
});

describe("PaginationNext", () => {
  test("renders disabled state as a persistent, non-interactive button", () => {
    const { container } = render(<PaginationNext disabled />);

    const disabledButton = within(container).getByRole("button", {
      name: "Next page (unavailable)",
    });
    expect(disabledButton).toHaveAttribute("aria-disabled", "true");
    expect(disabledButton).toHaveAttribute("tabindex", "-1");
  });
});
