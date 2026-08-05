import { PortableText } from "@portabletext/react";
import type { ACTIVE_FAQ_PAGE_QUERY_RESULT } from "@nr/sanity/types";
import { stegaClean } from "next-sanity";

import type {
  FAQContact,
  FAQContentPackageProps,
  FAQItem,
} from "@/components/FAQContentPackage/faq-content-package-types";

type FaqPage = NonNullable<ACTIVE_FAQ_PAGE_QUERY_RESULT>;
type FaqPackage = NonNullable<FaqPage["faqContentPackage"]>;
type FaqItemData = NonNullable<FaqPackage["items"]>[number];
type FaqContactData = FaqPackage["contactCard"];

const clean = (value: string | null | undefined): string =>
  stegaClean(value ?? "").trim();

const mapItem = (item: FaqItemData): FAQItem | null => {
  const question = clean(item.question);
  const { answer } = item;
  if (!question || !answer?.length) {
    return null;
  }
  return { id: item._key, question, answer: <PortableText value={answer} /> };
};

const mapContact = (contact: FaqContactData): FAQContact | null => {
  const heading = clean(contact?.heading);
  if (!heading) {
    return null;
  }

  const email = clean(contact?.email);
  const phone = clean(contact?.phone);
  const helpCenterLabel = clean(contact?.helpCenterLabel);
  const helpCenterHref = clean(contact?.helpCenterHref);
  const helpCenter =
    helpCenterLabel && helpCenterHref
      ? { label: helpCenterLabel, href: helpCenterHref }
      : undefined;

  return {
    heading,
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(helpCenter ? { helpCenter } : {}),
  };
};

export const mapFaqContentPackageToProps = (
  faqPage: FaqPage,
): FAQContentPackageProps | null => {
  const pkg = faqPage.faqContentPackage;
  if (!pkg) {
    return null;
  }

  const title = clean(pkg.title);
  const contact = mapContact(pkg.contactCard);
  const items = (pkg.items ?? []).flatMap((item) => {
    const mapped = mapItem(item);
    return mapped ? [mapped] : [];
  });

  if (!title || !contact || items.length === 0) {
    return null;
  }

  return { title, contact, items };
};
