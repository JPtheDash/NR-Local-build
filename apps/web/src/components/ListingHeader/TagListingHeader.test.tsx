import { describe, expect, it } from "vitest";

import { TagListingHeader } from "@/components/ListingHeader/TagListingHeader";
import { render, screen } from "@/lib/test/test-utils";

describe("TagListingHeader", () => {
  it("renders the tag label as the page heading", () => {
    render(<TagListingHeader label="Donald Trump" slug="donald-trump" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Donald Trump" }),
    ).toBeInTheDocument();
  });

  it("offers to follow the tag by its label", async () => {
    render(<TagListingHeader label="Donald Trump" slug="donald-trump" />);

    expect(
      await screen.findByRole("switch", { name: "Follow Donald Trump" }),
    ).toBeInTheDocument();
  });
});
