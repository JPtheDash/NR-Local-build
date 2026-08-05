"use client";

import { useId } from "react";
import { useT } from "next-i18next/client";

import { FaqContactCard } from "@/components/FAQContentPackage/FaqContactCard";
import type { FAQContentPackageProps } from "@/components/FAQContentPackage/faq-content-package-types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion/accordion";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

const ResponsiveSpacer = () => (
  <>
    <Spacer className="col-span-12 lg:hidden" size="lg" />
    <Spacer className="col-span-12 hidden lg:block" size="xl" />
  </>
);

export const FAQContentPackage = ({
  title,
  contact,
  items,
  topSpacing = true,
  className,
}: FAQContentPackageProps) => {
  const { t } = useT("faq-content-package");
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={cn("grid-standard", className)}
    >
      {topSpacing && <ResponsiveSpacer />}
      <div className="col-span-12 flex flex-col gap-6 lg:col-span-4 lg:justify-between lg:gap-0">
        <h2 id={titleId} className="heading-lg-regular">
          {title}
        </h2>
        <FaqContactCard contact={contact} />
      </div>
      <Accordion
        aria-label={t("questionsLabel")}
        className="col-span-12 lg:col-span-8"
        collapsible
        defaultValue={items[0]?.id}
        type="single"
      >
        {items.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {topSpacing && <ResponsiveSpacer />}
    </section>
  );
};

FAQContentPackage.displayName = "FAQContentPackage";
