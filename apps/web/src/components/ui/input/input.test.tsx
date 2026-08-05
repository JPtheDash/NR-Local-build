import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Input } from "@/components/ui/input/input";

describe("Input", () => {
  it("renders a labeled text input with helper text", () => {
    render(
      <Input
        label="Label text here"
        placeholder="label text here"
        description="Helper text goes here"
      />,
    );

    expect(screen.getByLabelText("Label text here")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("label text here")).toBeInTheDocument();
    expect(screen.getByText("Helper text goes here")).toBeInTheDocument();
  });

  it("associates helper text with the input via aria-describedby", () => {
    render(
      <Input id="email" label="Email" description="Helper text goes here" />,
    );

    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-describedby", "email-description");
    expect(screen.getByText("Helper text goes here")).toHaveAttribute(
      "id",
      "email-description",
    );
  });

  it("merges consumer aria-describedby with the field description", () => {
    render(
      <Input
        id="email"
        label="Email"
        description="Helper text goes here"
        aria-describedby="extra-hint"
      />,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-describedby",
      "email-description extra-hint",
    );
  });

  it("renders the append icon as decorative", () => {
    render(<Input label="Search" placeholder="Search" />);

    /* data-slot marks the decorative wrapper; no role exposes it to Testing Library queries */
    // eslint-disable-next-line testing-library/no-node-access -- assert aria-hidden on non-role decorative wrapper
    const appendIcon = document.querySelector('[data-slot="append-icon"]');
    expect(appendIcon).toHaveAttribute("aria-hidden");
  });

  it("omits the append icon when showAppendIcon is false", () => {
    render(
      <Input
        label="Search"
        placeholder="Search"
        showAppendIcon={false}
        showClearButton={false}
      />,
    );

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("marks the input as filled when it has a default value", () => {
    render(
      <Input
        label="Email"
        placeholder="Email"
        defaultValue="jane.doe@email.com"
      />,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "data-has-value",
      "",
    );
  });

  it("omits data-has-value when the field is empty", () => {
    render(<Input label="Email" placeholder="Email" />);

    expect(screen.getByLabelText("Email")).not.toHaveAttribute(
      "data-has-value",
    );
  });

  it("omits data-has-value when empty without a placeholder", () => {
    render(<Input label="Email" />);

    expect(screen.getByLabelText("Email")).not.toHaveAttribute(
      "data-has-value",
    );
  });

  it("marks the input as filled without a placeholder when it has a default value", () => {
    render(<Input label="Email" defaultValue="jane.doe@email.com" />);

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "data-has-value",
      "",
    );
  });

  it("clears the native input value when clear is pressed without onClear", async () => {
    const user = userEvent.setup();

    render(<Input label="Email" defaultValue="jane.doe@email.com" />);

    const input = screen.getByLabelText("Email");
    expect(input).toHaveValue("jane.doe@email.com");

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(input).toHaveValue("");
    expect(input).not.toHaveAttribute("data-has-value");
  });

  it("calls onClear when the clear button is pressed", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();

    render(
      <Input
        label="Email"
        placeholder="Email"
        defaultValue="jane.doe@email.com"
        onClear={onClear}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("marks the input as invalid and links the error message in the error status", () => {
    render(
      <Input
        id="email"
        label="Label text here"
        placeholder="label text here"
        status="error"
        description="Helper text goes here"
      />,
    );

    const input = screen.getByLabelText("Label text here");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-errormessage", "email-description");
    expect(input).not.toHaveAttribute("aria-describedby", "email-description");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Helper text goes here",
    );
  });

  it("keeps extra aria-describedby ids on error without duplicating the error message id", () => {
    render(
      <Input
        id="email"
        label="Email"
        status="error"
        description="Helper text goes here"
        aria-describedby="extra-hint"
      />,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-describedby",
      "extra-hint",
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-errormessage",
      "email-description",
    );
  });

  it("announces success feedback with role status", () => {
    render(
      <Input
        label="Label text here"
        placeholder="label text here"
        status="success"
        description="Helper text goes here"
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Helper text goes here",
    );
    expect(screen.getByLabelText("Label text here")).not.toHaveAttribute(
      "aria-invalid",
    );
  });

  it("lets keyboard users reach the clear control when the field has a value", async () => {
    const user = userEvent.setup();

    render(
      <Input
        label="Email"
        placeholder="Email"
        defaultValue="jane.doe@email.com"
      />,
    );

    await user.tab();
    expect(screen.getByLabelText("Email")).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Clear" })).toHaveFocus();
  });

  it("returns focus to the input after clearing with the keyboard", async () => {
    const user = userEvent.setup();

    render(<Input label="Email" defaultValue="jane.doe@email.com" />);

    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Clear" })).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(screen.getByLabelText("Email")).toHaveValue("");
  });

  it("renders without a visible label when label is omitted", () => {
    render(<Input aria-label="Search" placeholder="Search" />);

    expect(screen.getByRole("textbox", { name: "Search" })).toBeInTheDocument();
    expect(screen.queryByText("Search")).not.toBeInTheDocument();
  });

  it("hides the clear button when disabled", () => {
    render(
      <Input
        label="Email"
        placeholder="Email"
        defaultValue="jane.doe@email.com"
        disabled
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Clear" }),
    ).not.toBeInTheDocument();
  });

  it("greys out the label and helper text when disabled", () => {
    render(
      <Input
        label="Label text here"
        placeholder="label text here"
        description="Helper text goes here"
        disabled
      />,
    );

    expect(screen.getByText("Label text here")).toHaveClass(
      "cursor-not-allowed",
      "text-text-input-base-default",
    );
    expect(screen.getByText("Helper text goes here")).toHaveClass(
      "cursor-not-allowed",
      "text-text-input-base-default",
    );
  });
});
