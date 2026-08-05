import { CogIcon } from "@sanity/icons/Cog";
import { ControlsIcon } from "@sanity/icons/Controls";
import { CreditCardIcon } from "@sanity/icons/CreditCard";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { MenuIcon } from "@sanity/icons/Menu";
import { StackCompactIcon } from "@sanity/icons/StackCompact";
import { defineField, defineType } from "sanity";

export const globalSettings = defineType({
  type: "document",
  name: "globalSettings",
  title: "Global Settings",
  icon: CogIcon,
  preview: {
    prepare() {
      return { title: "Global Settings" };
    },
  },
  groups: [
    { name: "pages", title: "Pages", icon: DocumentsIcon, default: true },
    { name: "navigation", title: "Navigation", icon: MenuIcon },
    { name: "footer", title: "Footer", icon: StackCompactIcon },
    { name: "checkout", title: "Checkout", icon: CreditCardIcon },
    { name: "features", title: "Features", icon: ControlsIcon },
  ],
  fields: [
    defineField({
      type: "reference",
      name: "activeHomePage",
      title: "Home Page",
      description: "The homepage version shown on the site.",
      group: "pages",
      to: [{ type: "homePage" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "reference",
      name: "activeFaqPage",
      title: "FAQ Page",
      description: "The FAQ page version shown on the site.",
      group: "pages",
      to: [{ type: "faqPage" }],
    }),
    defineField({
      type: "reference",
      name: "activeFeedPage",
      title: "My Feed Page",
      description: "The My Feed page configuration shown on the site.",
      group: "pages",
      to: [{ type: "feedPage" }],
    }),
    defineField({
      type: "globalNavigation",
      name: "globalnavigation",
      title: "Global Navigation",
      group: "navigation",
    }),
    defineField({
      type: "footer",
      name: "footer",
      title: "Footer",
      group: "footer",
    }),
    defineField({
      type: "checkoutCountrySettings",
      name: "checkoutCountrySettings",
      title: "Checkout Country Settings",
      group: "checkout",
    }),
    defineField({
      type: "featureFlags",
      name: "featureFlags",
      title: "Feature Flags",
      group: "features",
    }),
  ],
});
