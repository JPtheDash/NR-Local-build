import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import type { ManageSubscriptionMockData } from "@/components/ManageSubscription/ManageSubscription.mocks";
import { mockManageSubscription } from "@/components/ManageSubscription/ManageSubscription.mocks";
import type { ManageSubscriptionMember } from "@/components/ManageSubscription/ManageSubscription";
import { ManageSubscription } from "@/components/ManageSubscription/ManageSubscription";

const ManageSubscriptionStory = (args: ManageSubscriptionMockData) => {
  const [inviteValue, setInviteValue] = useState("");
  const [members, setMembers] = useState<readonly ManageSubscriptionMember[]>(
    args.group.members,
  );

  return (
    <ManageSubscription
      {...args}
      group={{
        ...args.group,
        inviteValue,
        members,
        onAddUser: () => {
          setInviteValue("");
        },
        onInviteChange: setInviteValue,
        onRemoveMember: (id) => {
          setMembers((currentMembers) =>
            currentMembers.filter((member) => member.id !== id),
          );
        },
      }}
    />
  );
};

const meta = {
  title: "Custom Components/Manage Subscription",
  component: ManageSubscriptionStory,
  args: mockManageSubscription,
  decorators: [
    (Story) => (
      <div className="bg-bg-base-primary min-h-screen w-full py-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ManageSubscriptionStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
