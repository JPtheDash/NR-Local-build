import { LinkIcon } from "@sanity/icons/Link";
import { defineArrayMember, defineField, defineType } from "sanity";

export const checkoutUpsellPlan = defineType({
  type: "object",
  name: "checkoutUpsellPlan",
  title: "Checkout Upsell Plan",
  fields: [
    defineField({
      type: "subscriptionPlan",
      name: "plan",
      title: "Plan",
    }),
    defineField({
      type: "string",
      name: "basePlanRecurlyId",
      title: "Base Plan Recurly ID",
    }),
  ],
  preview: {
    select: {
      title: "plan.title",
      basePlanRecurlyId: "basePlanRecurlyId",
    },
    prepare({ title, basePlanRecurlyId }) {
      return {
        title: title ?? "Checkout Upsell Plan",
        subtitle: basePlanRecurlyId,
      };
    },
  },
});

export const checkoutDaisyChain = defineType({
  type: "document",
  name: "checkoutDaisyChain",
  title: "Checkout Daisy Chain",
  icon: LinkIcon,
  fields: [
    defineField({
      type: "array",
      name: "upsellPlans",
      title: "Upsell Plans",
      of: [defineArrayMember({ type: "checkoutUpsellPlan" })],
    }),
    defineField({
      type: "subscriptionPlan",
      name: "giftPlan",
      title: "Gift Plan",
    }),
    defineField({
      type: "string",
      name: "shareCouponCode",
      title: "Share Coupon Code",
      description: "Recurly coupon code",
    }),
    defineField({
      type: "string",
      name: "shareFreeAccessTitle",
      title: "Share Free Access Title",
      description:
        'Offer copy for the shared free-access offer (e.g. "3 Months Free" or "$10 Off") — not limited to a fixed number of months.',
    }),
    defineField({
      type: "string",
      name: "shareFreeAccessEmailTitle",
      title: "Share Free Access Email Title",
      description: "Offer copy used in the friend invite email body.",
    }),
    defineField({
      type: "reference",
      name: "shareFreeAccessReturnPage",
      title: "Share Free Access Return Subscription Landing Page",
      description:
        "Subscription landing page invitees land on to claim the offer, scoped to the plans it should apply to.",
      to: [{ type: "subscriptionLandingPage" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "reference",
      name: "donationConfiguration",
      title: "Donation Configuration",
      description:
        "Donation limits, Recurly item code, and optional gift promo settings",
      to: [{ type: "donationConfiguration" }],
    }),
    defineField({
      type: "array",
      name: "newsletters",
      title: "Newsletters",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "newsletter" }],
        }),
      ],
    }),
  ],
  preview: {
    select: {
      shareCouponCode: "shareCouponCode",
      donationConfigurationTitle: "donationConfiguration.title",
      donationItemCode: "donationConfiguration.donationItemCode",
      upsellPlans: "upsellPlans",
    },
    prepare({
      shareCouponCode,
      donationConfigurationTitle,
      donationItemCode,
      upsellPlans,
    }) {
      const upsellCount = Array.isArray(upsellPlans) ? upsellPlans.length : 0;
      let upsellLabel: string | null = null;
      if (upsellCount === 1) {
        upsellLabel = "1 upsell plan";
      } else if (upsellCount > 1) {
        upsellLabel = `${upsellCount} upsell plans`;
      }
      const donationLabel =
        donationConfigurationTitle ?? donationItemCode ?? null;
      const subtitle = [upsellLabel, shareCouponCode, donationLabel]
        .filter(Boolean)
        .join(" · ");

      return {
        title: "Checkout Daisy Chain",
        subtitle: subtitle || undefined,
      };
    },
  },
});
