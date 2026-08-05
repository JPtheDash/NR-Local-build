import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CheckEmailView } from "./SignInForm";

const meta = {
  title: "Pages/Sign In Form/Check Your Email",
  component: CheckEmailView,
  parameters: {
    docs: {
      description: {
        component:
          "Email verification step for sign-in code entry with resend and alternate method options. Code input requires an accessible label. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    isBusy: { control: "boolean" },
    submitError: { control: "text" },
    code: { control: "text" },
    notice: { control: "text" },
    onCodeChange: { table: { disable: true } },
    onSubmit: { table: { disable: true } },
    onResend: { table: { disable: true } },
    onUseAnotherMethod: { table: { disable: true } },
  },
  args: {
    code: "",
    onCodeChange: () => {},
    // The view auto-submits when the code reaches full length, so a plain
    // no-op would let the browser perform a real form GET — which Storybook
    // observes as a navigation to `iframe.html?` and renders as "No Preview".
    onSubmit: (e) => e.preventDefault(),
    onResend: () => {},
    onUseAnotherMethod: () => {},
    isBusy: false,
    submitError: null,
  },
} satisfies Meta<typeof CheckEmailView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Filled: Story = {
  args: {
    code: "123456",
  },
};

export const WithError: Story = {
  args: {
    code: "000000",
    submitError: "That code is invalid or expired. Please try again.",
  },
};

export const NewDeviceVerification: Story = {
  args: {
    notice:
      "We detected a login attempt from a new device or browser, and have sent a 6-digit verification code to jane.smith@example.com.",
  },
};
