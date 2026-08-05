import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { Dropdown } from "./dropdown";

const options = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

describe("Dropdown", () => {
  it("renders a combobox named by its label with the selected option's text", () => {
    render(
      <Dropdown
        label="Sort by"
        onValueChange={vi.fn()}
        options={options}
        value="newest"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Sort by" });
    expect(trigger).toHaveTextContent("Newest first");
  });

  it("opens on click and lists every option", async () => {
    const user = userEvent.setup();
    render(
      <Dropdown
        label="Sort by"
        onValueChange={vi.fn()}
        options={options}
        value="newest"
      />,
    );

    await user.click(screen.getByRole("combobox", { name: "Sort by" }));

    expect(
      screen.getByRole("option", { name: "Newest first" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Oldest first" }),
    ).toBeInTheDocument();
  });

  it("reports the chosen option through onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        label="Sort by"
        onValueChange={onValueChange}
        options={options}
        value="newest"
      />,
    );

    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    await user.click(screen.getByRole("option", { name: "Oldest first" }));

    expect(onValueChange).toHaveBeenCalledWith("oldest");
  });

  it("shows a placeholder when no value is selected", () => {
    render(
      <Dropdown
        label="State"
        onValueChange={vi.fn()}
        options={options}
        placeholder="--"
        value=""
      />,
    );

    expect(screen.getByRole("combobox", { name: "State" })).toHaveTextContent(
      "--",
    );
  });
});
