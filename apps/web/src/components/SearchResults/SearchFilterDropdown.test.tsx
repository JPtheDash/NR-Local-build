import userEvent from "@testing-library/user-event";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { SearchFilterDropdown } from "@/components/SearchResults/SearchFilterDropdown";

const OPTIONS = [
  { value: "article", label: "Article", count: 3 },
  { value: "video", label: "Video", count: 1 },
];

describe("SearchFilterDropdown", () => {
  it("opens to reveal filter options", async () => {
    const user = userEvent.setup();
    render(
      <SearchFilterDropdown
        label="Content Type"
        options={OPTIONS}
        selectedValues={[]}
        onChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Content Type" }));

    expect(screen.getByRole("checkbox", { name: /Article/ })).not.toBeChecked();
  });

  it("calls onChange with the toggled value added", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SearchFilterDropdown
        label="Content Type"
        options={OPTIONS}
        selectedValues={[]}
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Content Type" }));
    await user.click(screen.getByRole("checkbox", { name: /Article/ }));

    expect(onChange).toHaveBeenCalledWith(["article"]);
  });

  it("shows a selected count on the trigger", () => {
    render(
      <SearchFilterDropdown
        label="Content Type"
        options={OPTIONS}
        selectedValues={["article"]}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Content Type (1)" }),
    ).toBeInTheDocument();
  });
});
