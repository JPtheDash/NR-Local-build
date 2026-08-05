import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PasswordFormView } from "./SignInForm";

const meta = {
  title: "Pages/Sign In Form/Password",
  component: PasswordFormView,
  parameters: {
    docs: {
      description: {
        component:
          "Password entry step in the sign-in flow with forgot-password and alternate method links. Password field requires an accessible label. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    isBusy: { control: "boolean" },
    submitError: { control: "text" },
    password: { control: "text" },
    onPasswordChange: { table: { disable: true } },
    onSubmit: { table: { disable: true } },
    onForgotPassword: { table: { disable: true } },
    onUseAnotherMethod: { table: { disable: true } },
  },
  args: {
    password: "",
    onPasswordChange: () => {},
    onSubmit: () => {},
    onForgotPassword: () => {},
    onUseAnotherMethod: () => {},
    isBusy: false,
    submitError: null,
  },
} satisfies Meta<typeof PasswordFormView>;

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
    submitError: "That password is incorrect. Please try again.",
  },
};
