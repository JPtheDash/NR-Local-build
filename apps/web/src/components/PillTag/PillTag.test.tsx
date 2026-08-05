import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TagIcon } from "@/components/icons/tag";
import { PillTag } from "@/components/PillTag/PillTag";
import { render, screen } from "@/lib/test/test-utils";

describe("PillTag", () => {
  it("renders the label", () => {
    render(
      <PillTag
        label="Technology"
        icon={<TagIcon />}
        removeLabel="Unfollow Technology"
        onRemove={vi.fn()}
      />,
    );
    expect(screen.getByText("Technology")).toBeInTheDocument();
  });

  it("invokes onRemove from the labelled cross control", async () => {
    const onRemove = vi.fn();
    render(
      <PillTag
        label="Technology"
        icon={<TagIcon />}
        removeLabel="Unfollow Technology"
        onRemove={onRemove}
      />,
    );
    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: "Unfollow Technology" }),
    );

    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
