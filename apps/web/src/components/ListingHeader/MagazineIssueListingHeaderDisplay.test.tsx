import { describe, expect, it } from "vitest";

import { Button } from "@/components/Button/Button";
import { MagazineIssueListingHeaderDisplay } from "@/components/ListingHeader/MagazineIssueListingHeaderDisplay";
import type { MagazineIssueListingHeaderDisplayProps } from "@/components/ListingHeader/MagazineIssueListingHeaderDisplay";
import { render, screen } from "@/lib/test/test-utils";

import { mockDescription, mockMagazineCover } from "./ListingHeader.mocks";

function renderHeader(
  overrides: Partial<MagazineIssueListingHeaderDisplayProps> = {},
) {
  render(
    <MagazineIssueListingHeaderDisplay
      archiveHref="/magazine/archive"
      browseArchiveLabel="Browse Archive"
      cover={mockMagazineCover}
      description={mockDescription}
      title="June 2026"
      {...overrides}
    />,
  );
}

describe("MagazineIssueListingHeaderDisplay", () => {
  it("renders the issue title, cover and description", () => {
    renderHeader();

    expect(
      screen.getByRole("heading", { level: 1, name: "June 2026" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: mockMagazineCover.alt }),
    ).toBeInTheDocument();
    expect(screen.getByText(mockDescription)).toBeInTheDocument();
  });

  it("renders no purchase call to action by default", () => {
    renderHeader();

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders the purchase call to action the consumer supplies", () => {
    renderHeader({
      purchaseSlot: <Button variant="primary">Buy the full issue</Button>,
    });

    expect(
      screen.getByRole("button", { name: "Buy the full issue" }),
    ).toBeInTheDocument();
  });

  it("sends Browse Archive to the destination it is given", () => {
    renderHeader({ archiveHref: "/magazine/all-issues" });

    expect(
      screen.getByRole("link", { name: "Browse Archive" }),
    ).toHaveAttribute("href", "/magazine/all-issues");
  });

  it("omits the description when there is none", () => {
    renderHeader({ description: undefined });

    expect(screen.queryByText(mockDescription)).not.toBeInTheDocument();
  });
});
