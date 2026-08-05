"use client";

import { useViafouraWidget } from "@/hooks/use-viafoura-widget";

type ViafouraConversationsProps = Readonly<{
  containerId: string;
}>;

export const ViafouraConversations = ({
  containerId,
}: ViafouraConversationsProps) => {
  useViafouraWidget(containerId);

  return (
    <div
      // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- required hook class for the Viafoura entry script, not a Tailwind class
      className="viafoura"
    >
      <vf-conversations
        data-testid="viafoura-conversations"
        vf-container-id={containerId}
      />
    </div>
  );
};
