"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";

import { CartIcon } from "@/components/icons/cart";
import { UserIcon } from "@/components/icons/user";
import { navigationIconControlClassName } from "@/components/GlobalNavigation/global-navigation-variants";
import { useGlobalNavigationAccount } from "@/components/GlobalNavigation/use-global-navigation-account";
import {
  NavMenuItem,
  NavigationMenuItem,
  NavigationMenuNavList,
} from "@/components/ui/navigation-menu/navigation-menu";
import { SignInDialog } from "@/components/SignInDialog/SignInDialog";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

type GlobalNavigationAccountActionsProps = Readonly<{
  cartHref: string;
}>;

function NavigationAccountIconLink({
  ariaLabel,
  href,
}: Readonly<{
  ariaLabel: string;
  href: string;
}>) {
  return (
    <Link
      aria-label={ariaLabel}
      className={cn(navigationIconControlClassName, "lg:hidden")}
      href={href}
    >
      <UserIcon />
    </Link>
  );
}

function NavigationAccountTextLink({
  href,
  label,
}: Readonly<{
  href: string;
  label: string;
}>) {
  const { t } = useT("navigation");

  return (
    <div className="hidden lg:block">
      <NavigationMenuNavList ariaLabel={t("account.menuAria")}>
        <NavigationMenuItem>
          <NavMenuItem
            href={href}
            label={label}
            openInNewTab={false}
            size="sm"
            variant="link"
          />
        </NavigationMenuItem>
      </NavigationMenuNavList>
    </div>
  );
}

function NavigationSignInIconControl({
  ariaLabel,
  onSignInComplete,
}: Readonly<{
  ariaLabel: string;
  onSignInComplete: () => void;
}>) {
  const { t } = useT("navigation");

  return (
    <SignInDialog
      accessibleTitle={t("account.signIn")}
      onSignInComplete={onSignInComplete}
    >
      <button
        aria-label={ariaLabel}
        className={cn(
          navigationIconControlClassName,
          "cursor-pointer lg:hidden",
        )}
        type="button"
      >
        <UserIcon />
      </button>
    </SignInDialog>
  );
}

function NavigationSignInTextControl({
  label,
  onSignInComplete,
}: Readonly<{
  label: string;
  onSignInComplete: () => void;
}>) {
  const { t } = useT("navigation");

  return (
    <SignInDialog
      accessibleTitle={t("account.signIn")}
      onSignInComplete={onSignInComplete}
    >
      <button
        className={cn(
          "body-sm-regular text-text-navigation-base-default border-border-navigation-default hover:border-border-navigation-hover hover:text-text-navigation-base-hover hidden cursor-pointer border-b border-solid py-0.5 lg:inline",
        )}
        type="button"
      >
        {label}
      </button>
    </SignInDialog>
  );
}

function NavigationCartLink({ cartHref }: Readonly<{ cartHref: string }>) {
  const { t } = useT("navigation");

  return (
    <Link
      aria-label={t("account.cartAria")}
      className={navigationIconControlClassName}
      href={cartHref}
    >
      <CartIcon />
    </Link>
  );
}

export function GlobalNavigationAccountActions({
  cartHref,
}: GlobalNavigationAccountActionsProps) {
  const { t } = useT("navigation");
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useGlobalNavigationAccount();

  if (!isLoaded) {
    return (
      <div aria-hidden className="flex h-4 items-center gap-5 lg:min-h-0" />
    );
  }

  const signedIn = isSignedIn && user != null;
  const userName =
    user?.firstName ?? user?.primaryEmailAddress?.emailAddress ?? undefined;
  const signInLabel =
    signedIn && userName != null
      ? t("account.greeting", { name: userName })
      : t("account.signIn");
  const accountAriaLabel =
    signedIn && userName != null
      ? t("account.accountForAria", { name: userName })
      : t("account.accountAria");

  const handleSignInComplete = () => {
    router.refresh();
  };

  return (
    <div className="flex items-center gap-5">
      {signedIn ? (
        <>
          <NavigationAccountIconLink
            ariaLabel={accountAriaLabel}
            href="/account"
          />
          <NavigationAccountTextLink href="/account" label={signInLabel} />
        </>
      ) : (
        <>
          <NavigationSignInIconControl
            ariaLabel={accountAriaLabel}
            onSignInComplete={handleSignInComplete}
          />
          <NavigationSignInTextControl
            label={signInLabel}
            onSignInComplete={handleSignInComplete}
          />
        </>
      )}
      <Separator
        className="h-4 self-center"
        color="light"
        orientation="vertical"
      />
      <NavigationCartLink cartHref={cartHref} />
    </div>
  );
}
