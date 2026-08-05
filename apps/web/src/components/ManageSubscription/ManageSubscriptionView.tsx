"use client";

import { useState } from "react";

import type { ManageSubscriptionMember } from "@/components/ManageSubscription/ManageSubscription";
import { ManageSubscription } from "@/components/ManageSubscription/ManageSubscription";
import { mockManageSubscription } from "@/components/ManageSubscription/ManageSubscription.mocks";

export const ManageSubscriptionView = () => {
  const [inviteValue, setInviteValue] = useState("");
  const [members, setMembers] = useState<readonly ManageSubscriptionMember[]>(
    mockManageSubscription.group.members,
  );

  return (
    <ManageSubscription
      {...mockManageSubscription}
      group={{
        ...mockManageSubscription.group,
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

ManageSubscriptionView.displayName = "ManageSubscriptionView";
