import { ClerkAPIResponseError } from "@clerk/nextjs/errors";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { clerkMockState, clerkMocks } from "@/lib/test/clerk-mock";
import { render, screen, waitFor } from "@/lib/test/test-utils";
import { EmailVerificationView } from "./EmailVerificationView";
import { SignUpForm } from "./SignUpForm";
import { SignUpFormView } from "./SignUpFormView";

function sessionExistsError() {
  return new ClerkAPIResponseError("You're already signed in.", {
    data: [
      {
        code: "session_exists",
        message: "You're already signed in.",
        long_message: "You're already signed in.",
        meta: {},
      },
    ],
    status: 422,
  });
}

const {
  password: mockPassword,
  sso: mockSso,
  reset: mockResetSignUp,
  finalize: mockFinalize,
  verifications: {
    sendEmailCode: mockSendEmailCode,
    verifyEmailCode: mockVerifyEmailCode,
  },
} = clerkMocks.signUp;
const { signOut: mockSignOut } = clerkMocks;

const baseViewProps = {
  email: "",
  password: "",
  onEmailChange: vi.fn(),
  onPasswordChange: vi.fn(),
  onSubmit: vi.fn(),
  onGoogleSignUp: vi.fn(),
  onAppleSignUp: vi.fn(),
  isBusy: false,
  submitError: null,
};

describe("SignUpFormView", () => {
  it("renders the page heading", () => {
    render(<SignUpFormView {...baseViewProps} />);
    expect(
      screen.getByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();
  });

  it("renders an email input associated with its label", () => {
    render(<SignUpFormView {...baseViewProps} />);
    expect(screen.getByLabelText("Email*")).toBeInTheDocument();
  });

  it("renders a password input associated with its label", () => {
    render(<SignUpFormView {...baseViewProps} />);
    expect(screen.getByLabelText("Password*")).toBeInTheDocument();
  });

  it("renders the Continue submit button", () => {
    render(<SignUpFormView {...baseViewProps} />);
    expect(
      screen.getByRole("button", { name: "Continue" }),
    ).toBeInTheDocument();
  });

  it("renders the Continue with Google button", () => {
    render(<SignUpFormView {...baseViewProps} />);
    expect(
      screen.getByRole("button", { name: /Continue with Google/i }),
    ).toBeInTheDocument();
  });

  it("renders the Continue with Apple button", () => {
    render(<SignUpFormView {...baseViewProps} />);
    expect(
      screen.getByRole("button", { name: /Continue with Apple/i }),
    ).toBeInTheDocument();
  });

  it("renders a Sign in link pointing to /sign-in", () => {
    render(<SignUpFormView {...baseViewProps} />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/sign-in",
    );
  });

  it("renders the notice under the heading when one is provided", () => {
    render(
      <SignUpFormView
        {...baseViewProps}
        notice="We couldn't find an account for new@example.com, so let's create one."
      />,
    );
    expect(
      screen.getByText(
        "We couldn't find an account for new@example.com, so let's create one.",
      ),
    ).toBeInTheDocument();
  });

  it("swaps the Sign in link for a button when onBackToSignIn is provided", async () => {
    const user = userEvent.setup();
    const onBackToSignIn = vi.fn();
    render(
      <SignUpFormView {...baseViewProps} onBackToSignIn={onBackToSignIn} />,
    );

    expect(
      screen.queryByRole("link", { name: "Sign in" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onBackToSignIn).toHaveBeenCalled();
  });

  it("calls onEmailChange when the user types in the email field", async () => {
    const user = userEvent.setup();
    const onEmailChange = vi.fn();
    render(<SignUpFormView {...baseViewProps} onEmailChange={onEmailChange} />);
    await user.type(screen.getByLabelText("Email*"), "a");
    expect(onEmailChange).toHaveBeenCalledWith("a");
  });

  it("calls onPasswordChange when the user types in the password field", async () => {
    const user = userEvent.setup();
    const onPasswordChange = vi.fn();
    render(
      <SignUpFormView {...baseViewProps} onPasswordChange={onPasswordChange} />,
    );
    await user.type(screen.getByLabelText("Password*"), "a");
    expect(onPasswordChange).toHaveBeenCalledWith("a");
  });

  it("calls onSubmit when the form is submitted", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
    render(
      <SignUpFormView
        {...baseViewProps}
        email="user@example.com"
        password="hunter2hunter2"
        onSubmit={onSubmit}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("calls onGoogleSignUp when the Google button is clicked", async () => {
    const user = userEvent.setup();
    const onGoogleSignUp = vi.fn();
    render(
      <SignUpFormView {...baseViewProps} onGoogleSignUp={onGoogleSignUp} />,
    );
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(onGoogleSignUp).toHaveBeenCalledTimes(1);
  });

  it("calls onAppleSignUp when the Apple button is clicked", async () => {
    const user = userEvent.setup();
    const onAppleSignUp = vi.fn();
    render(<SignUpFormView {...baseViewProps} onAppleSignUp={onAppleSignUp} />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Apple/i }),
    );
    expect(onAppleSignUp).toHaveBeenCalledTimes(1);
  });

  it("disables all interactive buttons when isBusy is true", () => {
    render(<SignUpFormView {...baseViewProps} isBusy />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /Continue with Google/i }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /Continue with Apple/i }),
    ).toBeDisabled();
  });

  it("shows an alert with the error message when submitError is set", () => {
    render(
      <SignUpFormView
        {...baseViewProps}
        submitError="Something went wrong. Please try again."
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
  });

  it("marks the inputs aria-invalid when submitError is set", () => {
    render(
      <SignUpFormView {...baseViewProps} submitError="Something went wrong." />,
    );
    expect(screen.getByLabelText("Email*")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Password*")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("does not render an error alert when submitError is null", () => {
    render(<SignUpFormView {...baseViewProps} submitError={null} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not mark the inputs aria-invalid when submitError is null", () => {
    render(<SignUpFormView {...baseViewProps} submitError={null} />);
    expect(screen.getByLabelText("Email*")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Password*")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});

describe("EmailVerificationView", () => {
  const baseProps = {
    email: "user@example.com",
    code: "",
    onCodeChange: vi.fn(),
    onSubmit: vi.fn((e: React.SyntheticEvent) => e.preventDefault()),
    onResend: vi.fn(),
    isBusy: false,
    submitError: null,
  };

  it("renders the Verify your email heading", () => {
    render(<EmailVerificationView {...baseProps} />);
    expect(
      screen.getByRole("heading", { name: "Verify your email" }),
    ).toBeInTheDocument();
  });

  it("renders the description with the user's email", () => {
    render(<EmailVerificationView {...baseProps} />);
    expect(
      screen.getByText(/sent to your email user@example.com/i),
    ).toBeInTheDocument();
  });

  it("renders a verification-code box for each digit", () => {
    render(<EmailVerificationView {...baseProps} />);
    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("keeps Continue enabled regardless of how many digits are entered", () => {
    const { rerender } = render(
      <EmailVerificationView {...baseProps} code="" />,
    );
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
    rerender(<EmailVerificationView {...baseProps} code="123" />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
    rerender(<EmailVerificationView {...baseProps} code="123456" />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
  });

  it("submits automatically once every digit is entered", () => {
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
    render(
      <EmailVerificationView
        {...baseProps}
        code="123456"
        onSubmit={onSubmit}
      />,
    );
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("does not auto-submit while the code is incomplete", () => {
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
    render(
      <EmailVerificationView {...baseProps} code="123" onSubmit={onSubmit} />,
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows an alert when submitError is set", () => {
    render(
      <EmailVerificationView
        {...baseProps}
        submitError="That code is invalid or expired. Please try again."
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "That code is invalid or expired. Please try again.",
    );
  });
});

describe("SignUpForm", () => {
  beforeEach(() => {
    // Default to "send / verify resolved" so tests that don't care about the
    // verification step don't have to stub these every time.
    mockSendEmailCode.mockResolvedValue({});
    mockVerifyEmailCode.mockResolvedValue({});
  });

  type TestUser = ReturnType<typeof userEvent.setup>;

  async function submitCredentials(user: TestUser) {
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.type(screen.getByLabelText("Password*"), "hunter2hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
  }

  async function fillOtp(user: TestUser, code: string) {
    const boxes = screen.getAllByRole("textbox");
    for (const [index, digit] of [...code].entries()) {
      await user.type(boxes[index], digit);
    }
  }

  it("pre-fills the email field from initialEmail", () => {
    render(<SignUpForm initialEmail="carried-over@example.com" />);
    expect(screen.getByLabelText("Email*")).toHaveValue(
      "carried-over@example.com",
    );
  });

  it("submits the pre-filled email when the user only adds a password", async () => {
    const user = userEvent.setup();
    mockPassword.mockResolvedValue({});
    render(<SignUpForm initialEmail="carried-over@example.com" />);
    await user.type(screen.getByLabelText("Password*"), "hunter2hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(mockPassword).toHaveBeenCalledWith({
      emailAddress: "carried-over@example.com",
      password: "hunter2hunter2",
    });
  });

  it("calls signUp.password with the trimmed email and password on submit", async () => {
    const user = userEvent.setup();
    mockPassword.mockResolvedValue({});
    render(<SignUpForm />);
    await submitCredentials(user);
    expect(mockPassword).toHaveBeenCalledWith({
      emailAddress: "user@example.com",
      password: "hunter2hunter2",
    });
  });

  it("shows an error alert when signUp.password rejects", async () => {
    const user = userEvent.setup();
    mockPassword.mockRejectedValue(new Error("Network error"));
    render(<SignUpForm />);
    await submitCredentials(user);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
  });

  it("advances to the verification step after a successful credentials submit when verification is required", async () => {
    const user = userEvent.setup();
    mockPassword.mockResolvedValue({});
    render(<SignUpForm />);
    await submitCredentials(user);
    expect(
      await screen.findByRole("heading", { name: "Verify your email" }),
    ).toBeInTheDocument();
    expect(mockSendEmailCode).toHaveBeenCalledTimes(1);
  });

  it("shows an error and stays on the credentials step when sending the verification code fails", async () => {
    const user = userEvent.setup();
    mockPassword.mockResolvedValue({});
    mockSendEmailCode.mockRejectedValue(new Error("Send failed"));
    render(<SignUpForm />);
    await submitCredentials(user);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't send a verification code. Please try again.",
    );
    expect(
      screen.queryByRole("heading", { name: "Verify your email" }),
    ).not.toBeInTheDocument();
  });

  it("verifies the entered code and finalizes the sign-up", async () => {
    const user = userEvent.setup();
    const onSignUpComplete = vi.fn();
    mockPassword.mockResolvedValue({});
    mockVerifyEmailCode.mockImplementation(() => {
      clerkMockState.signUpStatus = "complete";
      clerkMockState.signUpUnverifiedFields = [];
      return Promise.resolve({});
    });
    mockFinalize.mockResolvedValue({});
    render(<SignUpForm onSignUpComplete={onSignUpComplete} />);
    await submitCredentials(user);
    await screen.findByRole("heading", { name: "Verify your email" });

    // Entering the final digit auto-submits — no Continue click needed.
    await fillOtp(user, "123456");

    await waitFor(() =>
      expect(mockVerifyEmailCode).toHaveBeenCalledWith({ code: "123456" }),
    );
    await waitFor(() => expect(mockFinalize).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onSignUpComplete).toHaveBeenCalledTimes(1));
  });

  it("shows an error alert when the verification code is rejected", async () => {
    const user = userEvent.setup();
    mockPassword.mockResolvedValue({});
    mockVerifyEmailCode.mockRejectedValue(new Error("Bad code"));
    render(<SignUpForm />);
    await submitCredentials(user);
    await screen.findByRole("heading", { name: "Verify your email" });

    await fillOtp(user, "000000");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "That code is invalid or expired. Please try again.",
    );
  });

  it("shows an incomplete-code error when Continue is clicked with too few digits", async () => {
    const user = userEvent.setup();
    mockPassword.mockResolvedValue({});
    render(<SignUpForm />);
    await submitCredentials(user);
    await screen.findByRole("heading", { name: "Verify your email" });

    await fillOtp(user, "123");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Enter all 6 digits.",
    );
    expect(mockVerifyEmailCode).not.toHaveBeenCalled();
  });

  it("renders a Resend control on the verification step", async () => {
    const user = userEvent.setup();
    mockPassword.mockResolvedValue({});
    render(<SignUpForm />);
    await submitCredentials(user);
    await screen.findByRole("heading", { name: "Verify your email" });

    // The button starts in its cooldown phase, so it carries the countdown
    // text and is disabled — driving it out of cooldown requires fake timers
    // that don't compose with testing-library's real-timer poll. Asserting
    // presence here keeps the handler wiring covered without that complexity.
    const resend = screen.getByRole("button", { name: /^Resend/ });
    expect(resend).toBeDisabled();
  });

  it("finalizes and calls onSignUpComplete when the credentials submit already returns complete", async () => {
    const user = userEvent.setup();
    const onSignUpComplete = vi.fn();
    mockPassword.mockImplementation(() => {
      clerkMockState.signUpStatus = "complete";
      clerkMockState.signUpUnverifiedFields = [];
      return Promise.resolve({});
    });
    mockFinalize.mockResolvedValue({});
    render(<SignUpForm onSignUpComplete={onSignUpComplete} />);
    await submitCredentials(user);

    await waitFor(() => expect(mockFinalize).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onSignUpComplete).toHaveBeenCalledTimes(1));
    expect(
      screen.queryByRole("heading", { name: "Verify your email" }),
    ).not.toBeInTheDocument();
  });

  it("calls signUp.sso with the Google OAuth strategy", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    render(<SignUpForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    await waitFor(() =>
      expect(mockSso).toHaveBeenCalledWith({
        strategy: "oauth_google",
        redirectUrl: "/",
        redirectCallbackUrl: "/sso-callback?redirect_url=%2F",
      }),
    );
    expect(mockResetSignUp).toHaveBeenCalledTimes(1);
    expect(mockResetSignUp.mock.invocationCallOrder[0]).toBeLessThan(
      mockSso.mock.invocationCallOrder[0],
    );
  });

  it("uses the supplied ssoRedirectUrl on the SSO call", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    render(<SignUpForm ssoRedirectUrl="/welcome" />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    await waitFor(() =>
      expect(mockSso).toHaveBeenCalledWith({
        strategy: "oauth_google",
        redirectUrl: "/welcome",
        redirectCallbackUrl: "/sso-callback?redirect_url=%2Fwelcome",
      }),
    );
  });

  it("calls signUp.sso with the Apple OAuth strategy", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    render(<SignUpForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Apple/i }),
    );
    await waitFor(() =>
      expect(mockSso).toHaveBeenCalledWith({
        strategy: "oauth_apple",
        redirectUrl: "/",
        redirectCallbackUrl: "/sso-callback?redirect_url=%2F",
      }),
    );
    expect(mockResetSignUp).toHaveBeenCalledTimes(1);
    expect(mockResetSignUp.mock.invocationCallOrder[0]).toBeLessThan(
      mockSso.mock.invocationCallOrder[0],
    );
  });

  it("shows an error alert when Google sign-up rejects", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockResolvedValue({});
    mockSso.mockRejectedValue(new Error("OAuth error"));
    render(<SignUpForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign up with Google. Please try again.",
    );
  });

  it("shows an error alert when Apple sign-up rejects", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockResolvedValue({});
    mockSso.mockRejectedValue(new Error("OAuth error"));
    render(<SignUpForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Apple/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign up with Apple. Please try again.",
    );
  });

  it("shows an error and does not call sso when reset fails", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockRejectedValue(new Error("Reset failed"));
    render(<SignUpForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign up with Google. Please try again.",
    );
    expect(mockSso).not.toHaveBeenCalled();
  });

  it("signs out and retries SSO when blocked by an existing session", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockResolvedValue({});
    mockSso
      .mockResolvedValueOnce({ error: sessionExistsError() })
      .mockResolvedValueOnce({});
    render(<SignUpForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    await waitFor(() => expect(mockSso).toHaveBeenCalledTimes(2));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockSso).toHaveBeenLastCalledWith({
      strategy: "oauth_google",
      redirectUrl: "/",
      redirectCallbackUrl: "/sso-callback?redirect_url=%2F",
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows an error when an existing session still blocks SSO after signing out", async () => {
    const user = userEvent.setup();
    mockResetSignUp.mockResolvedValue({});
    mockSso.mockResolvedValue({ error: sessionExistsError() });
    render(<SignUpForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign up with Google. Please try again.",
    );
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockSso).toHaveBeenCalledTimes(2);
  });

  it("signs out and retries finalize when blocked by an existing session", async () => {
    const user = userEvent.setup();
    mockPassword.mockImplementation(() => {
      clerkMockState.signUpStatus = "complete";
      clerkMockState.signUpUnverifiedFields = [];
      return Promise.resolve({});
    });
    mockFinalize
      .mockResolvedValueOnce({ error: sessionExistsError() })
      .mockResolvedValueOnce({});
    render(<SignUpForm />);
    await submitCredentials(user);
    await waitFor(() => expect(mockFinalize).toHaveBeenCalledTimes(2));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it("signs out and retries the credentials submit when blocked by an existing session", async () => {
    const user = userEvent.setup();
    mockPassword
      .mockResolvedValueOnce({ error: sessionExistsError() })
      .mockResolvedValueOnce({});
    render(<SignUpForm />);
    await submitCredentials(user);
    await waitFor(() => expect(mockPassword).toHaveBeenCalledTimes(2));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });
});
