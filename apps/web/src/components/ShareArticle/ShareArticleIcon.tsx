import type { ReactNode } from "react";

import { Button } from "@/components/Button/Button";

export type ShareArticleIconConfig = Readonly<{
  id: string;
  icon: ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
}>;

export const ShareArticleIcon = ({
  icon,
  label,
  href,
  onClick,
}: Omit<ShareArticleIconConfig, "id">) => {
  if (href != null) {
    return (
      <Button asChild variant="icon-tertiary" icon={icon}>
        <a
          href={href}
          rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
        >
          <span className="sr-only">{label}</span>
        </a>
      </Button>
    );
  }

  return (
    <Button
      variant="icon-tertiary"
      icon={icon}
      srText={label}
      onClick={onClick}
    />
  );
};
