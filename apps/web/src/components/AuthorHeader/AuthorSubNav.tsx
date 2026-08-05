"use client";

import { useT } from "next-i18next/client";

import type { AuthorSubNavSection } from "@/components/AuthorHeader/author-header-types";

type AuthorSubNavProps = Readonly<{
  sections: AuthorSubNavSection[];
}>;

export const AuthorSubNav = ({ sections }: AuthorSubNavProps) => {
  const { t } = useT("author-header");

  if (sections.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={t("subNavLabel")}
      className="w-full scrollbar-none overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      <ul
        className="body-sm-regular m-0 flex list-none items-center justify-start gap-10 p-0 pt-6"
        role="list"
      >
        <li>
          <a
            aria-current="page"
            className="border-border-navigation-active border-b pb-0.5 whitespace-nowrap"
            href="#top"
          >
            {t("tabAll")}
          </a>
        </li>
        {sections.map((section) => (
          <li key={`${section.id}-${section.label}`}>
            <a
              className="pb-0.5 whitespace-nowrap hover:underline"
              href={`#${section.id}`}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

AuthorSubNav.displayName = "AuthorSubNav";
