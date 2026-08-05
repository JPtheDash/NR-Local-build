import { render, screen, waitFor } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { InviteFriends } from "@/components/InviteFriends/InviteFriends";
import type { DaisyChainContextValue } from "@/hooks/use-daisy-chain";
import { DaisyChainContext } from "@/hooks/use-daisy-chain";
import {
  INVITE_EMAIL_SERVICE_UNAVAILABLE,
  INVITE_EMAIL_UNAUTHORIZED,
  INVITE_EMAIL_VALIDATION_ERROR,
} from "@/lib/test/msw/handlers/friends-invite";

const daisyChainWithId: DaisyChainContextValue = {
  currentStep: "share",
  stepData: {
    share: { couponCode: "SHARE1MONTHFREE", daisyChainId: "daisy-chain-1" },
  },
  advanceStep: () => {},
};

describe("InviteFriends", () => {
  it("renders 3 email inputs by default", () => {
    render(<InviteFriends />);

    expect(screen.getAllByRole("textbox")).toHaveLength(3);
  });

  it("assigns distinct name attributes to each default email input", () => {
    render(<InviteFriends />);

    const inputs = screen.getAllByRole("textbox");
    expect(inputs[0]).toHaveAttribute("name", "invite-friend-1");
    expect(inputs[1]).toHaveAttribute("name", "invite-friend-2");
    expect(inputs[2]).toHaveAttribute("name", "invite-friend-3");
  });

  it("renders the heading and card copy", () => {
    render(<InviteFriends />);

    expect(
      screen.getByRole("heading", { name: /help spread the news/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/share 1 month free access/i)).toBeInTheDocument();
  });

  it("adds 3 more inputs on 'Invite More' click", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    await user.click(screen.getByRole("button", { name: /invite more/i }));

    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("announces how many email fields were added on 'Invite More' click", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    await user.click(screen.getByRole("button", { name: /invite more/i }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "3 more email fields added.",
    );
  });

  it("moves focus to the first newly added email field on 'Invite More' click", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    await user.click(screen.getByRole("button", { name: /invite more/i }));

    expect(screen.getAllByRole("textbox")[3]).toHaveFocus();
  });

  it("disables 'Invite More' once the maximum of 12 inputs is reached", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    const inviteMore = screen.getByRole("button", { name: /invite more/i });

    await user.click(inviteMore); // 6
    await user.click(inviteMore); // 9
    await user.click(inviteMore); // 12

    expect(inviteMore).toBeDisabled();
    expect(screen.getAllByRole("textbox")).toHaveLength(12);
  });

  it("disables 'Send Invites' when no valid email is entered", () => {
    render(<InviteFriends />);

    expect(
      screen.getByRole("button", { name: /send invites/i }),
    ).toBeDisabled();
  });

  it("enables 'Send Invites' after entering at least one valid email", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    const [firstInput] = screen.getAllByRole("textbox");
    await user.type(firstInput, "test@example.com");

    expect(
      screen.getByRole("button", { name: /send invites/i }),
    ).not.toBeDisabled();
  });

  it("shows an error message on blur for a non-empty invalid email", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    const [firstInput] = screen.getAllByRole("textbox");
    await user.type(firstInput, "notanemail");
    await user.tab();

    expect(
      screen.getByText(/please enter a valid email address/i),
    ).toBeInTheDocument();
  });

  it("shows an error and keeps Send Invites disabled for testmail@mail", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    const [firstInput] = screen.getAllByRole("textbox");
    await user.type(firstInput, "testmail@mail");
    await user.tab();

    expect(
      screen.getByText(/please enter a valid email address/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send invites/i }),
    ).toBeDisabled();
  });

  it("does not show an error for an empty input on blur", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    const [firstInput] = screen.getAllByRole("textbox");
    await user.click(firstInput);
    await user.tab();

    expect(
      screen.queryByText(/please enter a valid email address/i),
    ).not.toBeInTheDocument();
  });

  it("calls advanceStep when 'Skip' is clicked, with no API call or banner flag", async () => {
    const user = userEvent.setup();
    const advanceStep = vi.fn();
    render(
      <DaisyChainContext value={{ ...daisyChainWithId, advanceStep }}>
        <InviteFriends />
      </DaisyChainContext>,
    );

    await user.click(screen.getByRole("button", { name: /skip/i }));

    expect(advanceStep).toHaveBeenCalledOnce();
    expect(sessionStorage.getItem("nr_show_banner")).toBeNull();
  });

  it("Skip is always enabled, even with no valid email entered", () => {
    render(<InviteFriends />);

    expect(screen.getByRole("button", { name: /skip/i })).not.toBeDisabled();
  });

  it("disables 'Send Invites' when a non-empty invalid email is present alongside a valid one", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    const inputs = screen.getAllByRole("textbox");
    await user.type(inputs[0], "valid@example.com");
    await user.type(inputs[1], "notvalid");

    expect(
      screen.getByRole("button", { name: /send invites/i }),
    ).toBeDisabled();
  });

  it("calls advanceStep when Send Invites succeeds with a valid email", async () => {
    const user = userEvent.setup();
    const advanceStep = vi.fn();
    render(
      <DaisyChainContext value={{ ...daisyChainWithId, advanceStep }}>
        <InviteFriends />
      </DaisyChainContext>,
    );

    const inputs = screen.getAllByRole("textbox");
    await user.type(inputs[0], "valid@example.com");
    await user.click(screen.getByRole("button", { name: /send invites/i }));

    await waitFor(() => {
      expect(advanceStep).toHaveBeenCalledOnce();
    });
  });

  it("shows a validation error and does not advance on a 400 VALIDATION_ERROR response", async () => {
    const user = userEvent.setup();
    const advanceStep = vi.fn();
    render(
      <DaisyChainContext value={{ ...daisyChainWithId, advanceStep }}>
        <InviteFriends />
      </DaisyChainContext>,
    );

    const inputs = screen.getAllByRole("textbox");
    await user.type(inputs[0], INVITE_EMAIL_VALIDATION_ERROR);
    await user.click(screen.getByRole("button", { name: /send invites/i }));

    expect(
      await screen.findByText(/one or more emails couldn't be sent/i),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/please enter a valid email address/i),
    ).toHaveLength(1);
    expect(advanceStep).not.toHaveBeenCalled();
  });

  it("shows an auth error and does not advance on a 401 response", async () => {
    const user = userEvent.setup();
    const advanceStep = vi.fn();
    render(
      <DaisyChainContext value={{ ...daisyChainWithId, advanceStep }}>
        <InviteFriends />
      </DaisyChainContext>,
    );

    const inputs = screen.getAllByRole("textbox");
    await user.type(inputs[0], INVITE_EMAIL_UNAUTHORIZED);
    await user.click(screen.getByRole("button", { name: /send invites/i }));

    expect(
      await screen.findByText(/please sign in again to send invites/i),
    ).toBeInTheDocument();
    expect(advanceStep).not.toHaveBeenCalled();
  });

  it("shows a service-unavailable error and does not advance on a 503 response", async () => {
    const user = userEvent.setup();
    const advanceStep = vi.fn();
    render(
      <DaisyChainContext value={{ ...daisyChainWithId, advanceStep }}>
        <InviteFriends />
      </DaisyChainContext>,
    );

    const inputs = screen.getAllByRole("textbox");
    await user.type(inputs[0], INVITE_EMAIL_SERVICE_UNAVAILABLE);
    await user.click(screen.getByRole("button", { name: /send invites/i }));

    expect(
      await screen.findByText(/invite service unavailable/i),
    ).toBeInTheDocument();
    expect(advanceStep).not.toHaveBeenCalled();
  });

  it("shows an error and does not call the API when daisyChainId is missing", async () => {
    const user = userEvent.setup();
    const advanceStep = vi.fn();
    render(
      <DaisyChainContext
        value={{ currentStep: "share", stepData: {}, advanceStep }}
      >
        <InviteFriends />
      </DaisyChainContext>,
    );

    const inputs = screen.getAllByRole("textbox");
    await user.type(inputs[0], "valid@example.com");

    expect(
      screen.getByRole("button", { name: /send invites/i }),
    ).not.toBeDisabled();

    await user.click(screen.getByRole("button", { name: /send invites/i }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(advanceStep).not.toHaveBeenCalled();
  });

  it("clears an input when the clear button is clicked", async () => {
    const user = userEvent.setup();
    render(<InviteFriends />);

    const [firstInput] = screen.getAllByRole("textbox");
    await user.type(firstInput, "test@example.com");

    const [clearButton] = screen.getAllByRole("button", {
      name: /clear email/i,
    });
    await user.click(clearButton);

    expect(firstInput).toHaveValue("");
  });
});
