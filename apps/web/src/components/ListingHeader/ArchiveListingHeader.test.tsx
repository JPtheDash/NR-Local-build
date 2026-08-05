import { describe, expect, it } from "vitest";

import { ArchiveListingHeader } from "@/components/ListingHeader/ArchiveListingHeader";
import { render, screen } from "@/lib/test/test-utils";

import { mockDescription } from "./ListingHeader.mocks";

describe("ArchiveListingHeader", () => {
  it("renders the title as the page heading with its description", () => {
    render(
      <ArchiveListingHeader
        description={mockDescription}
        title="70 Year Magazine Archive"
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "70 Year Magazine Archive",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(mockDescription)).toBeInTheDocument();
  });

  it("renders no follow control, sub-navigation, sign-up or button", () => {
    render(
      <ArchiveListingHeader
        description={mockDescription}
        title="70 Year Magazine Archive"
      />,
    );

    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByTestId("newsletter-form")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("omits the description when there is none", () => {
    render(<ArchiveListingHeader title="70 Year Magazine Archive" />);

    expect(screen.queryByText(mockDescription)).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "70 Year Magazine Archive",
      }),
    ).toBeInTheDocument();
  });
});
