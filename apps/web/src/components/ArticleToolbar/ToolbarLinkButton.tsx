import type { ReactNode } from "react";

import { Button } from "@/components/Button/Button";
import Link from "next/link";

type ToolbarLinkButtonProps = Readonly<{
  href: string;
  icon?: ReactNode;
  label: string;
}>;

export const ToolbarLinkButton = ({
  href,
  icon,
  label,
}: ToolbarLinkButtonProps) => (
  <Button asChild variant="secondary" size="lg" leftIcon={icon}>
    <Link href={href}>{label}</Link>
  </Button>
);
