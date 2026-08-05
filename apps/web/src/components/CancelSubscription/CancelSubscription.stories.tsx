import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { useState } from "react";

import { CancelSubscription } from "@/components/CancelSubscription/CancelSubscription";
import { mockCancelSubscription } from "@/components/CancelSubscription/CancelSubscription.mocks";

type CancelSubscriptionStoryProps = ComponentProps<typeof CancelSubscription>;

const CancelSubscriptionStory = (args: CancelSubscriptionStoryProps) => {
  const [selectedReason, setSelectedReason] = useState<string | undefined>();

  return (
    <CancelSubscription
      {...args}
      onReasonChange={setSelectedReason}
      selectedReason={selectedReason}
    />
  );
};

const meta = {
  title: "Custom Components/Cancel Subscription",
  component: CancelSubscription,
  args: mockCancelSubscription,
  decorators: [
    (Story) => (
      <div className="bg-bg-base-tertiary py-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => <CancelSubscriptionStory {...args} />,
} satisfies Meta<typeof CancelSubscription>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
