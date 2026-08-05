import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { InviteFriends } from "@/components/InviteFriends/InviteFriends";

const meta = {
  title: "Checkout Page/Invite Friends",
  component: InviteFriends,
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof InviteFriends>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Default state: 3 empty email inputs, Send Invites disabled. */
export const Default: Story = {};

/** Expanded state: click "Invite More" in the canvas to see additional inputs scroll within the 290px boundary. */
export const WithMoreInvites: Story = {};
