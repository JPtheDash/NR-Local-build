import { cn } from "@/lib/cn";
import { hasPortableTextContent } from "./has-portable-text-content";
import type { ARTICLE_QUERY_RESULT } from "@nr/sanity/types";
import { PortableText } from "@portabletext/react";
import { getT } from "next-i18next/server";
import { richTextComponents } from "@/components/RichText/rich-text-components";
import { Separator } from "@/components/ui/separator/separator";

type WhyThisMatters = NonNullable<ARTICLE_QUERY_RESULT>["whyThisMatters"];

type KeyTakeawaysProps = Readonly<{
  whyThisMatters: WhyThisMatters | undefined;
  className?: string;
}>;

export const KeyTakeaways = async ({
  whyThisMatters,
  className,
}: KeyTakeawaysProps) => {
  if (!hasPortableTextContent(whyThisMatters)) {
    return null;
  }

  const { t } = await getT("article", { lng: "en" });

  return (
    <section
      data-testid="key-takeaways"
      className={cn("flex flex-col gap-8", className)}
    >
      <Separator />
      <div className="space-y-2">
        <h2 className="heading-sm-regular">{t("keyTakeawaysHeading")}</h2>
        <PortableText value={whyThisMatters} components={richTextComponents} />
      </div>
      <Separator />
    </section>
  );
};
