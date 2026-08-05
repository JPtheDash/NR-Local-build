import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { NewPasswordFormView } from "./SignInForm";

const meta = {
  title: "Pages/Sign In Form/New Password",
  component: NewPasswordFormView,
  parameters: {
    docs: {
      description: {
        component:
          "Reset-password form for setting a new password after a reset link. Password field requires an accessible label. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    isBusy: { control: "boolean" },
    submitError: { control: "text" },
    password: { control: "text" },
    onPasswordChange: { table: { disable: true } },
    onSubmit: { table: { disable: true } },
  },
  args: {
    password: "",
    onPasswordChange: () => {},
    onSubmit: () => {},
    isBusy: false,
    submitError: null,
  },
} satisfies Meta<typeof NewPasswordFormView>;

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
    submitError: "We couldn't update your password. Please try again.",
  },
};
