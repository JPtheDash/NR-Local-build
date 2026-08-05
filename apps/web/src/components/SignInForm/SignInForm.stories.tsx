import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SignInFormView, UseAnotherMethodView } from "./SignInForm";

const meta = {
  title: "Pages/Sign In Form",
  component: SignInFormView,
  parameters: {
    docs: {
      description: {
        component:
          "Sign-in flow starting with email entry, plus an alternate method step with Google, Apple, and email code options. Form fields use labeled inputs. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    isBusy: { control: "boolean" },
    submitError: { control: "text" },
    email: { control: "text" },
    onEmailChange: { table: { disable: true } },
    onSubmit: { table: { disable: true } },
    onGoogleSignIn: { table: { disable: true } },
    onAppleSignIn: { table: { disable: true } },
  },
  args: {
    email: "",
    onEmailChange: () => {},
    onSubmit: () => {},
    onGoogleSignIn: () => {},
    onAppleSignIn: () => {},
    isBusy: false,
    submitError: null,
  },
} satisfies Meta<typeof SignInFormView>;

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

// --- Use Another Method step -----------------------------------------------
// The Storybook entry for SignInForm doubles as the showcase for the rest of
// the sign-in flow's sub-views. UseAnotherMethodView is a distinct component
// with its own props, so each variant declares its own typed args and `render`.

type UseAnotherMethodStory = StoryObj<typeof UseAnotherMethodView>;

const useAnotherMethodBaseArgs = {
  email: "name@example.com",
  onGoogleSignIn: () => {},
  onAppleSignIn: () => {},
  onEmailCode: () => {},
  onBack: () => {},
  isBusy: false,
  submitError: null,
} satisfies React.ComponentProps<typeof UseAnotherMethodView>;

export const UseAnotherMethod: UseAnotherMethodStory = {
  args: useAnotherMethodBaseArgs,
  render: (args) => <UseAnotherMethodView {...args} />,
};

export const UseAnotherMethodLoading: UseAnotherMethodStory = {
  args: { ...useAnotherMethodBaseArgs, isBusy: true },
  render: (args) => <UseAnotherMethodView {...args} />,
};

export const UseAnotherMethodWithError: UseAnotherMethodStory = {
  args: {
    ...useAnotherMethodBaseArgs,
    submitError: "We couldn't send a code. Please try again.",
  },
  render: (args) => <UseAnotherMethodView {...args} />,
};
