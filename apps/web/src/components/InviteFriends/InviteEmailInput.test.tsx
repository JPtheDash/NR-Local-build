import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { InviteEmailInput } from "@/components/InviteFriends/InviteEmailInput";

const defaultProps = {
  index: 1,
  email: "",
  isTouched: false,
  label: "Email 1",
  placeholder: "Enter the Email",
  clearLabel: "Clear email 1",
  errorText: "Please enter a valid email address",
  onClear: vi.fn(),
  onChange: vi.fn(),
  onBlur: vi.fn(),
};

describe("InviteEmailInput", () => {
  it("renders an email input with the correct aria-label", () => {
    render(<InviteEmailInput {...defaultProps} />);

    expect(
      screen.getByRole("textbox", { name: "Email 1" }),
    ).toBeInTheDocument();
  });

  it("shows the placeholder when empty", () => {
    render(<InviteEmailInput {...defaultProps} />);

    expect(screen.getByPlaceholderText("Enter the Email")).toBeInTheDocument();
  });

  it("does not show an error when not touched", () => {
    render(
      <InviteEmailInput
        {...defaultProps}
        email="notanemail"
        isTouched={false}
      />,
    );

    expect(
      screen.queryByText("Please enter a valid email address"),
    ).not.toBeInTheDocument();
  });

  it("does not show an error for an empty touched input", () => {
    render(<InviteEmailInput {...defaultProps} email="" isTouched />);

    expect(
      screen.queryByText("Please enter a valid email address"),
    ).not.toBeInTheDocument();
  });

  it("shows an error when touched with an invalid email", () => {
    render(<InviteEmailInput {...defaultProps} email="notanemail" isTouched />);

    expect(
      screen.getByText("Please enter a valid email address"),
    ).toBeInTheDocument();
  });

  it("does not show an error for a valid email when touched", () => {
    render(
      <InviteEmailInput
        {...defaultProps}
        email="valid@example.com"
        isTouched
      />,
    );

    expect(
      screen.queryByText("Please enter a valid email address"),
    ).not.toBeInTheDocument();
  });

  it("shows an error when hasServerError is true, even if untouched", () => {
    render(
      <InviteEmailInput
        {...defaultProps}
        email="valid@example.com"
        isTouched={false}
        hasServerError
      />,
    );

    expect(
      screen.getByText("Please enter a valid email address"),
    ).toBeInTheDocument();
  });

  it("calls onChange with the new value when typing", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<InviteEmailInput {...defaultProps} onChange={onChange} />);

    await user.type(screen.getByRole("textbox"), "a");

    expect(onChange).toHaveBeenCalledWith("a");
  });

  it("calls onBlur when the input loses focus", async () => {
    const onBlur = vi.fn();
    const user = userEvent.setup();
    render(<InviteEmailInput {...defaultProps} onBlur={onBlur} />);

    await user.click(screen.getByRole("textbox"));
    await user.tab();

    expect(onBlur).toHaveBeenCalledOnce();
  });

  it("disables browser autofill for invitee email fields", () => {
    render(<InviteEmailInput {...defaultProps} index={1} />);

    const input = screen.getByRole("textbox", { name: "Email 1" });
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
  });

  it("keeps unique field names across invite email inputs", () => {
    render(<InviteEmailInput {...defaultProps} index={2} label="Email 2" />);

    const input = screen.getByRole("textbox", { name: "Email 2" });
    expect(input).toHaveAttribute("id", "invite-friend-2");
    expect(input).toHaveAttribute("name", "invite-friend-2");
  });
});
