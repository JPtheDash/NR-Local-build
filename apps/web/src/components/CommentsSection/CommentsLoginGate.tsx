"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { SignInDialog } from "@/components/SignInDialog/SignInDialog";
import { Separator } from "@/components/ui/separator/separator";

export const CommentsLoginGate = () => {
  const { t } = useT("comments");
  const router = useRouter();

  const handleSignInComplete = () => {
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="body-sm-regular themelight text-text-base-primary">
          {t("loginRequired")}
        </p>
        <div className="flex items-center gap-3">
          <Button asChild size="sm" variant="tertiary">
            <Link href="/sign-up">{t("signUp")}</Link>
          </Button>
          <SignInDialog
            accessibleTitle={t("logIn")}
            onSignInComplete={handleSignInComplete}
          >
            <Button size="sm" variant="tertiary">
              {t("logIn")}
            </Button>
          </SignInDialog>
        </div>
      </div>
      <Separator />
    </div>
  );
};
