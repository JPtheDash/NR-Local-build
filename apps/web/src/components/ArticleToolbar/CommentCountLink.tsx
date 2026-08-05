"use client";

import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { CommentBubbleIcon } from "@/components/icons/comment-bubble";
import { useViafouraWidget } from "@/hooks/use-viafoura-widget";

type CommentCountLinkProps = Readonly<{
  articleId: string;
}>;

export const CommentCountLink = ({ articleId }: CommentCountLinkProps) => {
  const { t } = useT("article-toolbar");

  useViafouraWidget(articleId);

  return (
    <Button
      asChild
      variant="secondary"
      size="lg"
      // Hold the height before the Viafoura script injects the count, while
      // still letting the label grow when text is resized.
      className="min-h-(--size-button-height-lg)"
      leftIcon={
        <CommentBubbleIcon
          // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- matches Figma's exact icon-to-slot ratio (13px glyph inset within the button's 16px icon slot)
          className="size-[13px]"
        />
      }
    >
      <a href="#comments-section">
        <span
          // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- `viafoura` is the required hook class for the Viafoura entry script, not a Tailwind class
          className="viafoura flex items-center"
        >
          <vf-conversations-count vf-container-id={articleId} />
        </span>
        {/* Keeps the visible count in the accessible name (e.g. "132 comments"). */}
        <span className="sr-only">{t("comments")}</span>
      </a>
    </Button>
  );
};
