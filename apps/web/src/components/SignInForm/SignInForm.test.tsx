/* eslint-disable max-lines */
import { ClerkAPIResponseError } from "@clerk/nextjs/errors";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { clerkMockState, clerkMocks } from "@/lib/test/clerk-mock";
import { render, screen, waitFor } from "@/lib/test/test-utils";
import {
  SignInFormView,
  PasswordFormView,
  UseAnotherMethodView,
  CheckEmailView,
  NewPasswordFormView,
  SignInForm,
} from "./SignInForm";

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

function identifierNotFoundError() {
  return new ClerkAPIResponseError("Couldn't find your account.", {
    data: [
      {
        code: "form_identifier_not_found",
        message: "Couldn't find your account.",
        long_message: "Couldn't find your account.",
        meta: {},
      },
    ],
    status: 422,
  });
}

const {
  create: mockCreate,
  sso: mockSso,
  reset: mockResetSignIn,
  finalize: mockFinalize,
  password: mockPassword,
  resetPasswordEmailCode: {
    sendCode: mockSendResetCode,
    verifyCode: mockVerifyResetCode,
    submitPassword: mockSubmitNewPassword,
  },
  emailCode: { sendCode: mockSendEmailCode, verifyCode: mockVerifyEmailCode },
  mfa: { sendEmailCode: mockSendMfaCode, verifyEmailCode: mockVerifyMfaCode },
} = clerkMocks.signIn;
const { signOut: mockSignOut } = clerkMocks;

const baseViewProps = {
  email: "",
  onEmailChange: vi.fn(),
  onSubmit: vi.fn(),
  onGoogleSignIn: vi.fn(),
  onAppleSignIn: vi.fn(),
  isBusy: false,
  submitError: null,
};

describe("SignInFormView", () => {
  it("renders the page heading", () => {
    render(<SignInFormView {...baseViewProps} />);
    expect(
      screen.getByRole("heading", { name: "Sign in to National Review" }),
    ).toBeInTheDocument();
  });

  it("renders an email input associated with its label", () => {
    render(<SignInFormView {...baseViewProps} />);
    expect(screen.getByLabelText("Email*")).toBeInTheDocument();
  });

  it("renders the Continue submit button", () => {
    render(<SignInFormView {...baseViewProps} />);
    expect(
      screen.getByRole("button", { name: "Continue" }),
    ).toBeInTheDocument();
  });

  it("renders the Continue with Google button", () => {
    render(<SignInFormView {...baseViewProps} />);
    expect(
      screen.getByRole("button", { name: /Continue with Google/i }),
    ).toBeInTheDocument();
  });

  it("renders the Continue with Apple button", () => {
    render(<SignInFormView {...baseViewProps} />);
    expect(
      screen.getByRole("button", { name: /Continue with Apple/i }),
    ).toBeInTheDocument();
  });

  it("renders a Create an account link pointing to /sign-up", () => {
    render(<SignInFormView {...baseViewProps} />);
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/sign-up");
  });

  it("overrides the heading text when headingText is provided", () => {
    render(
      <SignInFormView
        {...baseViewProps}
        headingText="Sign in or create account"
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Sign in or create account" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Sign in to National Review" }),
    ).not.toBeInTheDocument();
  });

  it("sets the placeholder on the email input when emailPlaceholder is provided", () => {
    render(
      <SignInFormView
        {...baseViewProps}
        emailPlaceholder="Enter your email address"
      />,
    );
    expect(screen.getByLabelText("Email*")).toHaveAttribute(
      "placeholder",
      "Enter your email address",
    );
  });

  it("does not set a placeholder on the email input by default", () => {
    render(<SignInFormView {...baseViewProps} />);
    expect(screen.getByLabelText("Email*")).not.toHaveAttribute("placeholder");
  });

  it("hides the Create an account link when hideSignUpLink is true", () => {
    render(<SignInFormView {...baseViewProps} hideSignUpLink />);
    expect(
      screen.queryByRole("link", { name: "Create an account" }),
    ).not.toBeInTheDocument();
  });

  it("calls onEmailChange when the user types in the email field", async () => {
    const user = userEvent.setup();
    const onEmailChange = vi.fn();
    render(<SignInFormView {...baseViewProps} onEmailChange={onEmailChange} />);
    await user.type(screen.getByLabelText("Email*"), "a");
    expect(onEmailChange).toHaveBeenCalledWith("a");
  });

  it("calls onSubmit when the form is submitted", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
    render(
      <SignInFormView
        {...baseViewProps}
        email="user@example.com"
        onSubmit={onSubmit}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("calls onGoogleSignIn when the Google button is clicked", async () => {
    const user = userEvent.setup();
    const onGoogleSignIn = vi.fn();
    render(
      <SignInFormView {...baseViewProps} onGoogleSignIn={onGoogleSignIn} />,
    );
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(onGoogleSignIn).toHaveBeenCalledTimes(1);
  });

  it("calls onAppleSignIn when the Apple button is clicked", async () => {
    const user = userEvent.setup();
    const onAppleSignIn = vi.fn();
    render(<SignInFormView {...baseViewProps} onAppleSignIn={onAppleSignIn} />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Apple/i }),
    );
    expect(onAppleSignIn).toHaveBeenCalledTimes(1);
  });

  it("disables all interactive buttons when isBusy is true", () => {
    render(<SignInFormView {...baseViewProps} isBusy />);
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
      <SignInFormView
        {...baseViewProps}
        submitError="Something went wrong. Please try again."
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
  });

  it("marks the email input aria-invalid when submitError is set", () => {
    render(
      <SignInFormView {...baseViewProps} submitError="Something went wrong." />,
    );
    expect(screen.getByLabelText("Email*")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("does not render an error alert when submitError is null", () => {
    render(<SignInFormView {...baseViewProps} submitError={null} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("PasswordFormView", () => {
  const basePasswordProps = {
    password: "",
    onPasswordChange: vi.fn(),
    onSubmit: vi.fn(),
    onForgotPassword: vi.fn(),
    onUseAnotherMethod: vi.fn(),
    isBusy: false,
    submitError: null,
  };

  it("renders the Enter password heading", () => {
    render(<PasswordFormView {...basePasswordProps} />);
    expect(
      screen.getByRole("heading", { name: "Enter password" }),
    ).toBeInTheDocument();
  });

  it("renders a password input associated with its label", () => {
    render(<PasswordFormView {...basePasswordProps} />);
    expect(screen.getByLabelText("Password*")).toHaveAttribute(
      "type",
      "password",
    );
  });

  it("calls onPasswordChange when the user types", async () => {
    const user = userEvent.setup();
    const onPasswordChange = vi.fn();
    render(
      <PasswordFormView
        {...basePasswordProps}
        onPasswordChange={onPasswordChange}
      />,
    );
    await user.type(screen.getByLabelText("Password*"), "s");
    expect(onPasswordChange).toHaveBeenCalledWith("s");
  });

  it("calls onForgotPassword when the Forgot password button is clicked", async () => {
    const user = userEvent.setup();
    const onForgotPassword = vi.fn();
    render(
      <PasswordFormView
        {...basePasswordProps}
        onForgotPassword={onForgotPassword}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Forgot password?" }));
    expect(onForgotPassword).toHaveBeenCalledTimes(1);
  });

  it("calls onUseAnotherMethod when the Use another method button is clicked", async () => {
    const user = userEvent.setup();
    const onUseAnotherMethod = vi.fn();
    render(
      <PasswordFormView
        {...basePasswordProps}
        onUseAnotherMethod={onUseAnotherMethod}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Use another method" }),
    );
    expect(onUseAnotherMethod).toHaveBeenCalledTimes(1);
  });

  it("shows an alert when submitError is set", () => {
    render(
      <PasswordFormView
        {...basePasswordProps}
        submitError="That password is incorrect. Please try again."
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "That password is incorrect. Please try again.",
    );
  });
});

describe("UseAnotherMethodView", () => {
  const baseProps = {
    email: "user@example.com",
    onGoogleSignIn: vi.fn(),
    onAppleSignIn: vi.fn(),
    onEmailCode: vi.fn(),
    onBack: vi.fn(),
    isBusy: false,
    submitError: null,
  };

  it("renders the Use another method heading", () => {
    render(<UseAnotherMethodView {...baseProps} />);
    expect(
      screen.getByRole("heading", { name: "Use another method" }),
    ).toBeInTheDocument();
  });

  it("renders an email-code button addressed to the user's email", () => {
    render(<UseAnotherMethodView {...baseProps} />);
    expect(
      screen.getByRole("button", { name: /Email code to user@example.com/i }),
    ).toBeInTheDocument();
  });

  it("calls onEmailCode when the email-code button is clicked", async () => {
    const user = userEvent.setup();
    const onEmailCode = vi.fn();
    render(<UseAnotherMethodView {...baseProps} onEmailCode={onEmailCode} />);
    await user.click(screen.getByRole("button", { name: /Email code to/i }));
    expect(onEmailCode).toHaveBeenCalledTimes(1);
  });

  it("calls onBack when the Back button is clicked", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<UseAnotherMethodView {...baseProps} onBack={onBack} />);
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});

describe("CheckEmailView", () => {
  const baseProps = {
    code: "",
    onCodeChange: vi.fn(),
    onSubmit: vi.fn((e: React.SyntheticEvent) => e.preventDefault()),
    onResend: vi.fn(),
    onUseAnotherMethod: vi.fn(),
    isBusy: false,
    submitError: null,
  };

  it("renders the page heading and the required-fields hint", () => {
    render(<CheckEmailView {...baseProps} />);
    expect(
      screen.getByRole("heading", { name: "Sign in to National Review" }),
    ).toBeInTheDocument();
    expect(screen.getByText("*Required fields")).toBeInTheDocument();
  });

  it("renders a verification-code box for each digit", () => {
    render(<CheckEmailView {...baseProps} />);
    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("keeps Continue enabled regardless of how many digits are entered", () => {
    const { rerender } = render(<CheckEmailView {...baseProps} code="" />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
    rerender(<CheckEmailView {...baseProps} code="123" />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
    rerender(<CheckEmailView {...baseProps} code="123456" />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
  });

  it("submits automatically once every digit is entered", () => {
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
    render(<CheckEmailView {...baseProps} code="123456" onSubmit={onSubmit} />);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("does not auto-submit while the code is incomplete", () => {
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
    render(<CheckEmailView {...baseProps} code="123" onSubmit={onSubmit} />);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("calls onUseAnotherMethod when its button is clicked", async () => {
    const user = userEvent.setup();
    const onUseAnotherMethod = vi.fn();
    render(
      <CheckEmailView {...baseProps} onUseAnotherMethod={onUseAnotherMethod} />,
    );
    await user.click(
      screen.getByRole("button", { name: "Use another method" }),
    );
    expect(onUseAnotherMethod).toHaveBeenCalledTimes(1);
  });

  it("renders the notice when provided", () => {
    render(
      <CheckEmailView
        {...baseProps}
        notice="We detected a login attempt from a new device or browser, and have sent a 6-digit verification code to user@example.com."
      />,
    );
    expect(
      screen.getByText(
        "We detected a login attempt from a new device or browser, and have sent a 6-digit verification code to user@example.com.",
      ),
    ).toBeInTheDocument();
  });

  it("does not render a notice by default", () => {
    render(<CheckEmailView {...baseProps} />);
    expect(
      screen.queryByText(/We detected a login attempt/),
    ).not.toBeInTheDocument();
  });
});

describe("NewPasswordFormView", () => {
  const baseNewPasswordProps = {
    password: "",
    onPasswordChange: vi.fn(),
    onSubmit: vi.fn(),
    isBusy: false,
    submitError: null,
  };

  it("renders the Set a new password heading", () => {
    render(<NewPasswordFormView {...baseNewPasswordProps} />);
    expect(
      screen.getByRole("heading", { name: "Set a new password" }),
    ).toBeInTheDocument();
  });

  it("renders a new password input associated with its label", () => {
    render(<NewPasswordFormView {...baseNewPasswordProps} />);
    expect(screen.getByLabelText("New password*")).toHaveAttribute(
      "type",
      "password",
    );
  });
});

describe("SignInForm", () => {
  type TestUser = ReturnType<typeof userEvent.setup>;

  async function advanceToPasswordStep(user: TestUser) {
    mockCreate.mockResolvedValue({});
    render(<SignInForm />);
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Enter password" });
  }

  async function advanceToOtherMethods(user: TestUser) {
    await advanceToPasswordStep(user);
    await user.click(
      screen.getByRole("button", { name: "Use another method" }),
    );
    await screen.findByRole("heading", { name: "Use another method" });
  }

  async function fillOtp(user: TestUser, code: string) {
    const boxes = screen.getAllByRole("textbox");
    for (const [index, digit] of [...code].entries()) {
      await user.type(boxes[index], digit);
    }
  }

  it("renders the step title as an h1 by default", () => {
    render(<SignInForm />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Sign in to National Review",
      }),
    ).toBeInTheDocument();
  });

  it("shows a custom heading text when headingText is provided", () => {
    render(<SignInForm headingText="Sign in or create account" />);
    expect(
      screen.getByRole("heading", { name: "Sign in or create account" }),
    ).toBeInTheDocument();
  });

  it("sets the email input placeholder when emailPlaceholder is provided", () => {
    render(<SignInForm emailPlaceholder="Enter your email address" />);
    expect(screen.getByLabelText("Email*")).toHaveAttribute(
      "placeholder",
      "Enter your email address",
    );
  });

  it("hides the Create an account link when hideSignUpLink is true", () => {
    render(<SignInForm hideSignUpLink />);
    expect(
      screen.queryByRole("link", { name: "Create an account" }),
    ).not.toBeInTheDocument();
  });

  it("calls onEmailSubmit instead of signIn.create when provided", async () => {
    const user = userEvent.setup();
    const onEmailSubmit = vi.fn().mockResolvedValue(undefined);
    render(<SignInForm onEmailSubmit={onEmailSubmit} />);
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onEmailSubmit).toHaveBeenCalledWith("user@example.com");
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("shows a generic error alert when onEmailSubmit throws", async () => {
    const user = userEvent.setup();
    const onEmailSubmit = vi.fn().mockRejectedValue(new Error("Lookup failed"));
    render(<SignInForm onEmailSubmit={onEmailSubmit} />);
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
  });

  it("renders the step title at the provided headingAs", () => {
    render(<SignInForm headingAs="h2" />);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Sign in to National Review",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });

  it("calls signIn.create with the trimmed email on submit", async () => {
    const user = userEvent.setup();
    mockCreate.mockResolvedValue({});
    render(<SignInForm />);
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(mockCreate).toHaveBeenCalledWith({ identifier: "user@example.com" });
  });

  it("advances to the password screen after a successful email submit", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    expect(
      screen.getByRole("heading", { name: "Enter password" }),
    ).toBeInTheDocument();
  });

  it("shows an error alert when signIn.create rejects", async () => {
    const user = userEvent.setup();
    mockCreate.mockRejectedValue(new Error("Network error"));
    render(<SignInForm />);
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
  });

  it("moves to account creation when no account matches the email", async () => {
    const user = userEvent.setup();
    mockCreate.mockResolvedValue({ error: identifierNotFoundError() });
    render(<SignInForm />);
    await user.type(screen.getByLabelText("Email*"), " new@example.com ");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email*")).toHaveValue("new@example.com");
    expect(
      screen.getByText(
        "We couldn't find an account for new@example.com, so let's create one.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("moves to account creation when signIn.create throws identifier-not-found", async () => {
    const user = userEvent.setup();
    mockCreate.mockRejectedValue(identifierNotFoundError());
    render(<SignInForm />);
    await user.type(screen.getByLabelText("Email*"), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();
  });

  it("keeps the account-creation heading at the host's heading level", async () => {
    const user = userEvent.setup();
    mockCreate.mockResolvedValue({ error: identifierNotFoundError() });
    render(<SignInForm headingAs="h2" />);
    await user.type(screen.getByLabelText("Email*"), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Create your account",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });

  it("returns to the email step from account creation without navigating", async () => {
    const user = userEvent.setup();
    mockCreate.mockResolvedValue({ error: identifierNotFoundError() });
    render(<SignInForm />);
    await user.type(screen.getByLabelText("Email*"), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Create your account" });

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByRole("heading", {
        name: "Sign in to National Review",
      }),
    ).toBeInTheDocument();
  });

  it("hands control back to the host when account creation completes", async () => {
    const user = userEvent.setup();
    const onSignInComplete = vi.fn();
    mockCreate.mockResolvedValue({ error: identifierNotFoundError() });
    render(<SignInForm onSignInComplete={onSignInComplete} />);
    await user.type(screen.getByLabelText("Email*"), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Create your account" });

    clerkMockState.signUpStatus = "complete";
    clerkMocks.signUp.password.mockResolvedValue({});
    clerkMocks.signUp.finalize.mockResolvedValue({});
    await user.type(screen.getByLabelText("Password*"), "hunter2hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await waitFor(() => {
      expect(clerkMocks.signUp.password).toHaveBeenCalledWith({
        emailAddress: "new@example.com",
        password: "hunter2hunter2",
      });
    });
    await waitFor(() => {
      expect(onSignInComplete).toHaveBeenCalled();
    });
  });

  it("submits the entered password with signIn.password", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockPassword.mockResolvedValue({});
    await user.type(screen.getByLabelText("Password*"), "hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(mockPassword).toHaveBeenCalledWith({ password: "hunter2" });
  });

  it("finalizes the sign-in when the password is correct", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockPassword.mockImplementation(() => {
      clerkMockState.signInStatus = "complete";
      return Promise.resolve({});
    });
    mockFinalize.mockResolvedValue({});
    await user.type(screen.getByLabelText("Password*"), "hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(mockFinalize).toHaveBeenCalledTimes(1));
  });

  it("calls onSignInComplete once an in-page sign-in completes", async () => {
    const user = userEvent.setup();
    const onSignInComplete = vi.fn();
    mockCreate.mockResolvedValue({});
    render(<SignInForm onSignInComplete={onSignInComplete} />);
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Enter password" });

    mockPassword.mockImplementation(() => {
      clerkMockState.signInStatus = "complete";
      return Promise.resolve({});
    });
    mockFinalize.mockResolvedValue({});
    await user.type(screen.getByLabelText("Password*"), "hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await waitFor(() => expect(onSignInComplete).toHaveBeenCalledTimes(1));
  });

  it("shows an error alert when the password is rejected", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockPassword.mockRejectedValue(new Error("Invalid password"));
    await user.type(screen.getByLabelText("Password*"), "wrong");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "That password is incorrect. Please try again.",
    );
  });

  async function advanceToClientTrustStep(user: TestUser) {
    await advanceToPasswordStep(user);
    mockPassword.mockImplementation(() => {
      clerkMockState.signInStatus = "needs_client_trust";
      return Promise.resolve({});
    });
    mockSendMfaCode.mockResolvedValue({});
    await user.type(screen.getByLabelText("Password*"), "hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByText(/We detected a login attempt/);
  }

  it("sends a second-factor email code when the password needs client trust", async () => {
    const user = userEvent.setup();
    await advanceToClientTrustStep(user);
    expect(mockSendMfaCode).toHaveBeenCalledTimes(1);
    expect(mockFinalize).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        "We detected a login attempt from a new device or browser, and have sent a 6-digit verification code to user@example.com.",
      ),
    ).toBeInTheDocument();
  });

  it("sends a second-factor email code when the password needs a second factor", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockPassword.mockImplementation(() => {
      clerkMockState.signInStatus = "needs_second_factor";
      return Promise.resolve({});
    });
    mockSendMfaCode.mockResolvedValue({});
    await user.type(screen.getByLabelText("Password*"), "hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByText(/We detected a login attempt/);
    expect(mockSendMfaCode).toHaveBeenCalledTimes(1);
  });

  it("verifies the client-trust code and finalizes the sign-in", async () => {
    const user = userEvent.setup();
    await advanceToClientTrustStep(user);

    mockVerifyMfaCode.mockImplementation(() => {
      clerkMockState.signInStatus = "complete";
      return Promise.resolve({});
    });
    mockFinalize.mockResolvedValue({});
    await fillOtp(user, "654321");

    await waitFor(() =>
      expect(mockVerifyMfaCode).toHaveBeenCalledWith({ code: "654321" }),
    );
    await waitFor(() => expect(mockFinalize).toHaveBeenCalledTimes(1));
  });

  it("shows an error and stays on the password screen when the client-trust code can't be sent", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockPassword.mockImplementation(() => {
      clerkMockState.signInStatus = "needs_client_trust";
      return Promise.resolve({});
    });
    mockSendMfaCode.mockRejectedValue(new Error("Send failed"));
    await user.type(screen.getByLabelText("Password*"), "hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't send a code. Please try again.",
    );
    expect(
      screen.getByRole("heading", { name: "Enter password" }),
    ).toBeInTheDocument();
  });

  it("shows an error when the client-trust code is rejected", async () => {
    const user = userEvent.setup();
    await advanceToClientTrustStep(user);
    mockVerifyMfaCode.mockRejectedValue(new Error("Invalid code"));
    await fillOtp(user, "000000");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "That code is invalid or expired. Please try again.",
    );
    expect(mockFinalize).not.toHaveBeenCalled();
  });

  it("sends a reset code and shows the code screen on Forgot password", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockSendResetCode.mockResolvedValue({});
    await user.click(screen.getByRole("button", { name: "Forgot password?" }));
    expect(await screen.findByText("*Required fields")).toBeInTheDocument();
    expect(mockSendResetCode).toHaveBeenCalledTimes(1);
  });

  it("verifies the reset code and advances to the new password screen", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockSendResetCode.mockResolvedValue({});
    await user.click(screen.getByRole("button", { name: "Forgot password?" }));
    await screen.findByText("*Required fields");

    mockVerifyResetCode.mockResolvedValue({});
    // Entering the final digit auto-submits — no Continue click needed.
    await fillOtp(user, "123456");

    expect(
      await screen.findByRole("heading", { name: "Set a new password" }),
    ).toBeInTheDocument();
    expect(mockVerifyResetCode).toHaveBeenCalledWith({ code: "123456" });
  });

  it("submits the new password with resetPasswordEmailCode.submitPassword", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockSendResetCode.mockResolvedValue({});
    await user.click(screen.getByRole("button", { name: "Forgot password?" }));
    await screen.findByText("*Required fields");

    mockVerifyResetCode.mockResolvedValue({});
    await fillOtp(user, "123456");
    await screen.findByRole("heading", { name: "Set a new password" });

    mockSubmitNewPassword.mockResolvedValue({});
    await user.type(screen.getByLabelText("New password*"), "newpass123");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await waitFor(() =>
      expect(mockSubmitNewPassword).toHaveBeenCalledWith({
        // eslint-disable-next-line sonarjs/no-hardcoded-passwords
        password: "newpass123",
      }),
    );
  });

  it("shows the Use another method screen from the password step", async () => {
    const user = userEvent.setup();
    await advanceToOtherMethods(user);
    expect(
      screen.getByRole("button", { name: /Continue with Google/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Email code to user@example.com/i }),
    ).toBeInTheDocument();
  });

  it("returns to the password step from Use another method", async () => {
    const user = userEvent.setup();
    await advanceToOtherMethods(user);
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(
      await screen.findByRole("heading", { name: "Enter password" }),
    ).toBeInTheDocument();
  });

  it("sends an email code and shows the code screen", async () => {
    const user = userEvent.setup();
    await advanceToOtherMethods(user);
    mockSendEmailCode.mockResolvedValue({});
    await user.click(screen.getByRole("button", { name: /Email code to/i }));
    expect(await screen.findByText("*Required fields")).toBeInTheDocument();
    expect(mockSendEmailCode).toHaveBeenCalledTimes(1);
  });

  it("shows an incomplete-code error when Continue is clicked with too few digits", async () => {
    const user = userEvent.setup();
    await advanceToOtherMethods(user);
    mockSendEmailCode.mockResolvedValue({});
    await user.click(screen.getByRole("button", { name: /Email code to/i }));
    await screen.findByText("*Required fields");

    await fillOtp(user, "123");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Enter all 6 digits.",
    );
    expect(mockVerifyEmailCode).not.toHaveBeenCalled();
  });

  it("verifies the email code and finalizes the sign-in", async () => {
    const user = userEvent.setup();
    await advanceToOtherMethods(user);
    mockSendEmailCode.mockResolvedValue({});
    await user.click(screen.getByRole("button", { name: /Email code to/i }));
    await screen.findByText("*Required fields");

    mockVerifyEmailCode.mockImplementation(() => {
      clerkMockState.signInStatus = "complete";
      return Promise.resolve({});
    });
    mockFinalize.mockResolvedValue({});
    await fillOtp(user, "654321");

    await waitFor(() =>
      expect(mockVerifyEmailCode).toHaveBeenCalledWith({ code: "654321" }),
    );
    await waitFor(() => expect(mockFinalize).toHaveBeenCalledTimes(1));
  });

  it("calls signIn.sso with the Google OAuth strategy", async () => {
    const user = userEvent.setup();
    mockResetSignIn.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    render(<SignInForm />);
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
    expect(mockResetSignIn).toHaveBeenCalledTimes(1);
    expect(mockResetSignIn.mock.invocationCallOrder[0]).toBeLessThan(
      mockSso.mock.invocationCallOrder[0],
    );
  });

  it("passes ssoRedirectUrl through to signIn.sso", async () => {
    const user = userEvent.setup();
    mockResetSignIn.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    render(<SignInForm ssoRedirectUrl="/account/settings" />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    await waitFor(() =>
      expect(mockSso).toHaveBeenCalledWith({
        strategy: "oauth_google",
        redirectUrl: "/account/settings",
        redirectCallbackUrl: "/sso-callback?redirect_url=%2Faccount%2Fsettings",
      }),
    );
  });

  it("defaults the SSO redirect to the page the flow started from", async () => {
    window.history.pushState({}, "", "/article/some-story?tab=comments");
    const user = userEvent.setup();
    mockResetSignIn.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    render(<SignInForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    await waitFor(() =>
      expect(mockSso).toHaveBeenCalledWith({
        strategy: "oauth_google",
        redirectUrl: "/article/some-story?tab=comments",
        redirectCallbackUrl:
          "/sso-callback?redirect_url=%2Farticle%2Fsome-story%3Ftab%3Dcomments",
      }),
    );
    window.history.pushState({}, "", "/");
  });

  it("calls signIn.sso with the Apple OAuth strategy", async () => {
    const user = userEvent.setup();
    mockResetSignIn.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    render(<SignInForm />);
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
    expect(mockResetSignIn).toHaveBeenCalledTimes(1);
  });

  it("runs SSO from the Use another method screen", async () => {
    const user = userEvent.setup();
    mockResetSignIn.mockResolvedValue({});
    mockSso.mockResolvedValue({});
    await advanceToOtherMethods(user);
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
    expect(mockResetSignIn.mock.invocationCallOrder[0]).toBeLessThan(
      mockSso.mock.invocationCallOrder[0],
    );
  });

  it("shows an error alert when Google sign-in rejects", async () => {
    const user = userEvent.setup();
    mockResetSignIn.mockResolvedValue({});
    mockSso.mockRejectedValue(new Error("OAuth error"));
    render(<SignInForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign in with Google. Please try again.",
    );
  });

  it("shows an error and does not call sso when reset fails", async () => {
    const user = userEvent.setup();
    mockResetSignIn.mockRejectedValue(new Error("Reset failed"));
    render(<SignInForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign in with Google. Please try again.",
    );
    expect(mockSso).not.toHaveBeenCalled();
  });

  it("signs out and retries SSO when blocked by an existing session", async () => {
    const user = userEvent.setup();
    mockResetSignIn.mockResolvedValue({});
    mockSso
      .mockResolvedValueOnce({ error: sessionExistsError() })
      .mockResolvedValueOnce({});
    render(<SignInForm />);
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
    mockResetSignIn.mockResolvedValue({});
    mockSso.mockResolvedValue({ error: sessionExistsError() });
    render(<SignInForm />);
    await user.click(
      screen.getByRole("button", { name: /Continue with Google/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign in with Google. Please try again.",
    );
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockSso).toHaveBeenCalledTimes(2);
  });

  it("signs out and retries finalize when blocked by an existing session", async () => {
    const user = userEvent.setup();
    await advanceToPasswordStep(user);
    mockPassword.mockImplementation(() => {
      clerkMockState.signInStatus = "complete";
      return Promise.resolve({});
    });
    mockFinalize
      .mockResolvedValueOnce({ error: sessionExistsError() })
      .mockResolvedValueOnce({});
    await user.type(screen.getByLabelText("Password*"), "hunter2hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(mockFinalize).toHaveBeenCalledTimes(2));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it("signs out and retries the email submit when blocked by an existing session", async () => {
    const user = userEvent.setup();
    mockCreate
      .mockResolvedValueOnce({ error: sessionExistsError() })
      .mockResolvedValueOnce({});
    render(<SignInForm />);
    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(2));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });
});
