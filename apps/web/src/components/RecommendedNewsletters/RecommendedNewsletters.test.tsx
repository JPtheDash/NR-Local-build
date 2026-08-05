import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RecommendedNewsletters } from "@/components/RecommendedNewsletters/RecommendedNewsletters";
import type { RecommendedNewsletterItem } from "@/components/RecommendedNewsletters/RecommendedNewsletters";

const newsletters: RecommendedNewsletterItem[] = [
  { id: "morning-jolt", title: "The Morning Jolt", frequencyLabel: "Daily" },
  { id: "capital-matters", title: "Capital Matters", frequencyLabel: "Weekly" },
  { id: "the-week", title: "The Week", frequencyLabel: "Weekly" },
];

describe("RecommendedNewsletters", () => {
  it("renders the heading", () => {
    render(<RecommendedNewsletters newsletters={newsletters} />);

    expect(
      screen.getByRole("heading", { name: /recommended newsletters/i }),
    ).toBeInTheDocument();
  });

  it("renders a checkbox for each newsletter", () => {
    render(<RecommendedNewsletters newsletters={newsletters} />);

    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
  });

  it("renders each newsletter title", () => {
    render(<RecommendedNewsletters newsletters={newsletters} />);

    expect(screen.getByText("The Morning Jolt")).toBeInTheDocument();
    expect(screen.getByText("Capital Matters")).toBeInTheDocument();
    expect(screen.getByText("The Week")).toBeInTheDocument();
  });

  it("renders Sign Up and Skip buttons", () => {
    render(<RecommendedNewsletters newsletters={newsletters} />);

    expect(
      screen.getByRole("button", { name: /sign up/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /skip/i })).toBeInTheDocument();
  });

  it("selecting a newsletter checks its checkbox", async () => {
    const user = userEvent.setup();
    render(<RecommendedNewsletters newsletters={newsletters} />);

    const [firstCheckbox] = screen.getAllByRole("checkbox");
    await user.click(firstCheckbox);

    expect(firstCheckbox).toBeChecked();
  });

  it("clicking a selected newsletter unchecks it", async () => {
    const user = userEvent.setup();
    render(<RecommendedNewsletters newsletters={newsletters} />);

    const [firstCheckbox] = screen.getAllByRole("checkbox");
    await user.click(firstCheckbox);
    await user.click(firstCheckbox);

    expect(firstCheckbox).not.toBeChecked();
  });

  it("shows validation error when Sign Up is clicked with nothing selected", async () => {
    const user = userEvent.setup();
    render(<RecommendedNewsletters newsletters={newsletters} />);

    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      /please select at least one newsletter/i,
    );
  });

  it("does not show validation error before Sign Up is clicked", () => {
    render(<RecommendedNewsletters newsletters={newsletters} />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("clears the validation error after selecting a newsletter", async () => {
    const user = userEvent.setup();
    render(<RecommendedNewsletters newsletters={newsletters} />);

    await user.click(screen.getByRole("button", { name: /sign up/i }));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    const [firstCheckbox] = screen.getAllByRole("checkbox");
    await user.click(firstCheckbox);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("calls onSubscribe with selected newsletter ids", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();
    render(
      <RecommendedNewsletters
        newsletters={newsletters}
        onSubscribe={onSubscribe}
      />,
    );

    const [firstCheckbox, , thirdCheckbox] = screen.getAllByRole("checkbox");
    await user.click(firstCheckbox);
    await user.click(thirdCheckbox);
    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(onSubscribe).toHaveBeenCalledExactlyOnceWith(
      expect.arrayContaining(["morning-jolt", "the-week"]),
    );
  });

  it("does not call onSubscribe when nothing is selected", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();
    render(
      <RecommendedNewsletters
        newsletters={newsletters}
        onSubscribe={onSubscribe}
      />,
    );

    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(onSubscribe).not.toHaveBeenCalled();
  });

  it("calls onSkip when Skip is clicked", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    render(
      <RecommendedNewsletters newsletters={newsletters} onSkip={onSkip} />,
    );

    await user.click(screen.getByRole("button", { name: /skip/i }));

    expect(onSkip).toHaveBeenCalledOnce();
  });

  it("Skip button is always enabled", () => {
    render(<RecommendedNewsletters newsletters={newsletters} />);

    expect(screen.getByRole("button", { name: /skip/i })).not.toBeDisabled();
  });

  it("renders with an empty newsletter list without crashing", () => {
    render(<RecommendedNewsletters newsletters={[]} />);

    expect(
      screen.getByRole("heading", { name: /recommended newsletters/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });
});
