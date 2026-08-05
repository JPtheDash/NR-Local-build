import type { PortableTextMarkComponentProps } from "@portabletext/react";
import type { ARTICLE_QUERY_RESULT } from "@nr/sanity/types";
import Link from "next/link";
import { getExternalLinkProps } from "@/lib/link/external-link";

type BodyBlock = NonNullable<
  NonNullable<ARTICLE_QUERY_RESULT>["bodyCopy"]
>[number];

export type LinkMark = Extract<
  NonNullable<Extract<BodyBlock, { _type: "block" }>["markDefs"]>[number],
  { _type: "link" }
>;

export const RichTextLink = ({
  children,
  value,
}: PortableTextMarkComponentProps<LinkMark>) => {
  if (!value?.href) {
    return <>{children}</>;
  }
  return (
    <Link
      href={value.href}
      className="underline underline-offset-2"
      {...getExternalLinkProps(value.href)}
    >
      {children}
    </Link>
  );
};
