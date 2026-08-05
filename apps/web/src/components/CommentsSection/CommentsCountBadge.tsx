"use client";

import { useT } from "next-i18next/client";

import { CommentBubbleIcon } from "@/components/icons/comment-bubble";
import { useViafouraWidget } from "@/hooks/use-viafoura-widget";

type CommentsCountBadgeProps = Readonly<{
  containerId: string;
}>;

export const CommentsCountBadge = ({
  containerId,
}: CommentsCountBadgeProps) => {
  const { t } = useT("comments");

  useViafouraWidget(containerId);

  return (
    <span
      aria-label={t("commentCountAria")}
      className="bg-bg-badge-comments-default text-text-badge-primary-base-default body-xs-regular flex items-center gap-1 rounded-sm p-0.5"
    >
      <CommentBubbleIcon className="size-4" />
      <span
        // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- `viafoura` is the required hook class for the Viafoura entry script, not a Tailwind class
        className="viafoura flex items-center"
      >
        <vf-conversations-count
          data-testid="viafoura-conversations-count"
          vf-container-id={containerId}
        />
      </span>
    </span>
  );
};
