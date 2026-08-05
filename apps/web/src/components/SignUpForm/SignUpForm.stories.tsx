import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { EmailVerificationView } from "./EmailVerificationView";
import { SignUpFormView } from "./SignUpFormView";

const meta = {
  title: "Pages/Sign Up Form",
  component: SignUpFormView,
  parameters: {
    docs: {
      description: {
        component:
          "Account creation with email and password, plus an email verification step. Form fields use labeled inputs. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    isBusy: { control: "boolean" },
    submitError: { control: "text" },
    email: { control: "text" },
    password: { control: "text" },
    onEmailChange: { table: { disable: true } },
    onPasswordChange: { table: { disable: true } },
    onSubmit: { table: { disable: true } },
    onGoogleSignUp: { table: { disable: true } },
    onAppleSignUp: { table: { disable: true } },
  },
  args: {
    email: "",
    password: "",
    onEmailChange: () => {},
    onPasswordChange: () => {},
    onSubmit: () => {},
    onGoogleSignUp: () => {},
    onAppleSignUp: () => {},
    isBusy: false,
    submitError: null,
  },
} satisfies Meta<typeof SignUpFormView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Loading: Story = {
  args: {
    isBusy: true,
  },
};

export const WithError: Story = {
  args: {
    email: "user@example.com",
    submitError: "Something went wrong. Please try again.",
  },
};

/**
 * How the form arrives when a sign-in attempt found no account for the entered
 * address: the email is carried over and "Sign in" goes back in place instead
 * of navigating to `/sign-in`.
 */
export const FromUnrecognizedSignIn: Story = {
  args: {
    email: "new-reader@example.com",
    notice:
      "We couldn't find an account for new-reader@example.com, so let's create one.",
    onBackToSignIn: () => {},
  },
};

// --- Verify Email step -----------------------------------------------------
// The Storybook entry for SignUpForm doubles as the showcase for the rest of
// the sign-up flow's sub-views. EmailVerificationView is a distinct component
// with its own props, so each variant declares its own typed args and `render`.

type VerifyEmailStory = StoryObj<typeof EmailVerificationView>;

const verifyEmailBaseArgs = {
  email: "name@example.com",
  code: "",
  onCodeChange: () => {},
  // The view auto-submits when the code reaches full length, so a plain
  // no-op would let the browser perform a real form GET — which Storybook
  // observes as a navigation to `iframe.html?` and renders as "No Preview".
  onSubmit: (e) => e.preventDefault(),
  onResend: () => {},
  isBusy: false,
  submitError: null,
} satisfies React.ComponentProps<typeof EmailVerificationView>;

export const VerifyEmail: VerifyEmailStory = {
  args: verifyEmailBaseArgs,
  render: (args) => <EmailVerificationView {...args} />,
};

export const VerifyEmailFilled: VerifyEmailStory = {
  args: { ...verifyEmailBaseArgs, code: "123456" },
  render: (args) => <EmailVerificationView {...args} />,
};

export const VerifyEmailWithError: VerifyEmailStory = {
  args: {
    ...verifyEmailBaseArgs,
    code: "000000",
    submitError: "That code is invalid or expired. Please try again.",
  },
  render: (args) => <EmailVerificationView {...args} />,
};
