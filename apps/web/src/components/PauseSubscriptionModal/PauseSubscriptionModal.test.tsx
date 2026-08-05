import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PauseSubscriptionModal } from "@/components/PauseSubscriptionModal/PauseSubscriptionModal";
import { render, screen } from "@/lib/test/test-utils";

describe("PauseSubscriptionModal", () => {
  it("renders the title, description, duration options, and actions when open", () => {
    render(<PauseSubscriptionModal defaultOpen onConfirmPause={vi.fn()} />);

    expect(
      screen.getByRole("dialog", { name: "Pause your subscription" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Your access continues through the end of your current billing period. Select a pause duration.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "1 month" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "2 months" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "3 months" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Confirm Pause" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Never mind" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("selects 1 month by default", () => {
    render(<PauseSubscriptionModal defaultOpen onConfirmPause={vi.fn()} />);

    expect(screen.getByRole("radio", { name: "1 month" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "2 months" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "3 months" })).not.toBeChecked();
  });

  it("allows selecting a single pause duration", async () => {
    const user = userEvent.setup();
    render(<PauseSubscriptionModal defaultOpen onConfirmPause={vi.fn()} />);

    await user.click(screen.getByRole("radio", { name: "3 months" }));

    expect(screen.getByRole("radio", { name: "3 months" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "1 month" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "2 months" })).not.toBeChecked();
  });

  it("submits the selected duration when Confirm Pause is clicked", async () => {
    const user = userEvent.setup();
    const onConfirmPause = vi.fn();
    render(
      <PauseSubscriptionModal defaultOpen onConfirmPause={onConfirmPause} />,
    );

    await user.click(screen.getByRole("radio", { name: "2 months" }));
    await user.click(screen.getByRole("button", { name: "Confirm Pause" }));

    expect(onConfirmPause).toHaveBeenCalledExactlyOnceWith(2);
    expect(
      screen.queryByRole("dialog", { name: "Pause your subscription" }),
    ).not.toBeInTheDocument();
  });

  it("dismisses without submitting when Never mind is clicked", async () => {
    const user = userEvent.setup();
    const onConfirmPause = vi.fn();
    render(
      <PauseSubscriptionModal defaultOpen onConfirmPause={onConfirmPause} />,
    );

    await user.click(screen.getByRole("radio", { name: "3 months" }));
    await user.click(screen.getByRole("button", { name: "Never mind" }));

    expect(onConfirmPause).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("dialog", { name: "Pause your subscription" }),
    ).not.toBeInTheDocument();
  });

  it("dismisses without submitting when the close icon is clicked", async () => {
    const user = userEvent.setup();
    const onConfirmPause = vi.fn();
    render(
      <PauseSubscriptionModal defaultOpen onConfirmPause={onConfirmPause} />,
    );

    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(onConfirmPause).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("dialog", { name: "Pause your subscription" }),
    ).not.toBeInTheDocument();
  });

  it("opens from a trigger and keeps the dialog closed initially", async () => {
    const user = userEvent.setup();
    render(
      <PauseSubscriptionModal onConfirmPause={vi.fn()}>
        <button type="button">Open pause modal</button>
      </PauseSubscriptionModal>,
    );

    expect(
      screen.queryByRole("dialog", { name: "Pause your subscription" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open pause modal" }));

    expect(
      screen.getByRole("dialog", { name: "Pause your subscription" }),
    ).toBeInTheDocument();
  });
});
