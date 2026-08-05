import { UserIcon } from "@sanity/icons/User";
import { defineField, defineType } from "sanity";

export const accountDashboard = defineType({
  type: "document",
  name: "accountDashboard",
  title: "Account Dashboard",
  icon: UserIcon,
  preview: {
    prepare() {
      return { title: "Account Dashboard" };
    },
  },
  fields: [
    defineField({
      type: "array",
      name: "promoBanner",
      title: "Promo Banners",
      description:
        "Full-width upgrade promos shown on the Account Dashboard. Add one entry per audience; the backend selects the first enabled banner that matches the signed-in user.",
      of: [{ type: "promoBanner" }],
    }),
  ],
});
