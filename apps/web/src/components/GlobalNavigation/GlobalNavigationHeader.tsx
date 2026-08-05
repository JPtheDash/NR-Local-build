import type { GlobalNavigationHeaderProps } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { globalNavigationHeaderVariants } from "@/components/GlobalNavigation/global-navigation-variants";

export function GlobalNavigationHeader({
  variant,
  scrolled,
  children,
}: GlobalNavigationHeaderProps) {
  return (
    <header
      className={globalNavigationHeaderVariants({
        variant,
        scrolled,
      })}
    >
      {children}
    </header>
  );
}
