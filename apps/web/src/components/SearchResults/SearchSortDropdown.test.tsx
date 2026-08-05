import userEvent from "@testing-library/user-event";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { SearchSortDropdown } from "@/components/SearchResults/SearchSortDropdown";

const OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "date_desc", label: "Newest to Oldest" },
];

describe("SearchSortDropdown", () => {
  it("shows the selected sort option on the trigger", () => {
    render(
      <SearchSortDropdown
        options={OPTIONS}
        value="relevance"
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Sort by Relevance" }),
    ).toBeInTheDocument();
  });

  it("calls onChange when a different sort option is selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SearchSortDropdown
        options={OPTIONS}
        value="relevance"
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Sort by/ }));
    await user.click(screen.getByRole("radio", { name: "Newest to Oldest" }));

    expect(onChange).toHaveBeenCalledWith("date_desc");
  });
});
