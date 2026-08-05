import type { ReactNode } from "react";

import { PointerIcon } from "@/components/icons/pointer";
import { cn } from "@/lib/cn";

export type ShareArticlePanelProps = Readonly<{
  children: ReactNode;
  className?: string;
}>;

export const ShareArticlePanel = ({
  children,
  className,
}: ShareArticlePanelProps) => (
  <div className={cn("relative w-fit", className)}>
    <div className="border-border-button-secondary-default bg-bg-base-primary flex flex-col items-start gap-4 rounded-sm border border-solid p-2">
      <PointerIcon className="absolute top-[-8px] left-[7px]" />
      <div className="w-full shrink-0">{children}</div>
    </div>
  </div>
);

ShareArticlePanel.displayName = "ShareArticlePanel";
