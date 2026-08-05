import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { InviteEmailInput } from "@/components/InviteFriends/InviteEmailInput";

const meta = {
  title: "Pages/Checkout Page/Invite Email Input",
  component: InviteEmailInput,
  argTypes: {
    onClear: { table: { disable: true } },
    onChange: { table: { disable: true } },
    onBlur: { table: { disable: true } },
  },
  args: {
    index: 1,
    email: "",
    isTouched: false,
    label: "Email 1",
    placeholder: "Enter the Email",
    clearLabel: "Clear email 1",
    errorText: "Please enter a valid email address",
    onClear: () => {},
    onChange: () => {},
    onBlur: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-103">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InviteEmailInput>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Empty input — default state. */
export const Empty: Story = {};

/** Input with a valid email entered. */
export const Filled: Story = {
  args: {
    email: "friend@example.com",
  },
};

/** Touched with an invalid email — shows error state. */
export const WithError: Story = {
  args: {
    email: "notanemail",
    isTouched: true,
  },
};
