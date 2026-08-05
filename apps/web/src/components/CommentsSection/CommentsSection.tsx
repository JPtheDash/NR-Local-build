"use client";

import { useT } from "next-i18next/client";

import { CommentsCountBadge } from "@/components/CommentsSection/CommentsCountBadge";
import { CommentsLoginGate } from "@/components/CommentsSection/CommentsLoginGate";
import { useCommentsAccount } from "@/components/CommentsSection/use-comments-account";
import { ViafouraConversations } from "@/components/CommentsSection/ViafouraConversations";
import { ViafouraNotificationTray } from "@/components/CommentsSection/ViafouraNotificationTray";
import { ViafouraSessionSync } from "@/components/CommentsSection/ViafouraSessionSync";
import { ViafouraEntryScript } from "@/components/Viafoura/ViafouraEntryScript";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import { isViafouraEnabled } from "@/lib/viafoura";

export type CommentsSectionProps = Readonly<{
  containerId: string;
  className?: string;
}>;

export const CommentsSection = ({
  containerId,
  className,
}: CommentsSectionProps) => {
  const { t } = useT("comments");
  const { isLoaded, isSignedIn } = useCommentsAccount();

  return (
    <section
      id="comments-section"
      className={cn("grid-standard gap-y-6 py-12", className)}
    >
      <div className="col-span-12 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <h2 className="heading-md-regular themelight text-text-base-primary">
            {t("title")}
          </h2>
          {isViafouraEnabled() && (
            <CommentsCountBadge containerId={containerId} />
          )}
        </div>
        <Separator />
      </div>
      {isViafouraEnabled() ? (
        <>
          {isLoaded && (
            <div className="col-span-12">
              {isSignedIn ? (
                <>
                  <ViafouraConversations containerId={containerId} />
                  <ViafouraNotificationTray />
                </>
              ) : (
                <CommentsLoginGate />
              )}
            </div>
          )}
          <ViafouraSessionSync />
          <ViafouraEntryScript />
        </>
      ) : (
        <p
          className="body-sm-regular themelight text-text-base-primary col-span-12"
          data-testid="comments-local-dev-notice"
        >
          {t("localDevUnavailable")}
        </p>
      )}
    </section>
  );
};
