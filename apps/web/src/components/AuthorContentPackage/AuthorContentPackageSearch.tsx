"use client";

import { useT } from "next-i18next/client";

import { Input } from "@/components/ui/input/input";
import { cn } from "@/lib/cn";

type AuthorContentPackageSearchProps = Readonly<{
  className?: string;
  searchPath: string;
}>;

export const AuthorContentPackageSearch = ({
  className,
  searchPath,
}: AuthorContentPackageSearchProps) => {
  const { t } = useT("author-content-package");

  return (
    <form
      action={searchPath}
      className={cn("w-full", className)}
      method="get"
      role="search"
    >
      <Input
        className="[&_label]:sr-only"
        label={t("searchLabel")}
        name="q"
        placeholder={t("searchPlaceholder")}
      />
    </form>
  );
};

AuthorContentPackageSearch.displayName = "AuthorContentPackageSearch";
