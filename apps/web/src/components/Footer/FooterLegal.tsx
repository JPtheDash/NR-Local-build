"use client";

import { PortableText } from "@portabletext/react";
import type {
  PortableTextComponents,
  PortableTextMarkComponentProps,
} from "@portabletext/react";
import { usePathname } from "next/navigation";

import type { FooterLegalBody } from "@/components/Footer/Footer.types";
import { getExternalLinkProps } from "@/lib/link/external-link";

type FooterLegalLinkMark = Extract<
  NonNullable<FooterLegalBody[number]["markDefs"]>[number],
  { _type: "link" }
>;

const FooterLegalLink = ({
  children,
  value,
}: PortableTextMarkComponentProps<FooterLegalLinkMark>) => {
  if (value?.href == null) {
    return <>{children}</>;
  }

  return (
    <a
      className="underline underline-offset-2"
      href={value.href}
      {...getExternalLinkProps(value.href)}
    >
      {children}
    </a>
  );
};

const legalComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="body-xs-regular">{children}</p>,
  },
  marks: { link: FooterLegalLink },
};

const isNriPath = (pathname: string | null): boolean =>
  pathname?.split("/").includes("nri") ?? false;

export type FooterLegalProps = Readonly<{
  legalLanguage?: FooterLegalBody;
  nriLegalLanguage?: FooterLegalBody;
}>;

export const FooterLegal = ({
  legalLanguage,
  nriLegalLanguage,
}: FooterLegalProps) => {
  const pathname = usePathname();
  const body = isNriPath(pathname) ? nriLegalLanguage : legalLanguage;

  if (body == null || body.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      <PortableText components={legalComponents} value={body} />
    </div>
  );
};
