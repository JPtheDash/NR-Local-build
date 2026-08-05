import type { FAQContentPackageProps } from "@/components/FAQContentPackage/faq-content-package-types";

export const mockFaqContentPackage = {
  title: "How can we help?",
  contact: {
    heading: "Still Need Help?",
    email: "plus@nationalreview.com",
    phone: "555–464–5526",
    helpCenter: {
      label: "Help Center",
      href: "https://help.nationalreview.com",
    },
  },
  items: [
    {
      id: "manage-subscription",
      question: "How do I manage my National Review subscription(s)?",
      answer: (
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna.
        </p>
      ),
    },
    {
      id: "nrplus-print-price",
      question:
        "If I am an NRPLUS (digital) member, do I need to pay the full price for a subscription to the print magazine?",
      answer: (
        <p>
          NRPLUS members receive a discounted rate on the print magazine. Visit
          your account page to see the current offer.
        </p>
      ),
    },
    {
      id: "premium-access-included",
      question:
        "Is premium access to www.nationalreview.com included with my print subscription?",
      answer: (
        <p>
          Yes — print subscribers can register for full digital access at no
          additional cost.
        </p>
      ),
    },
  ],
} satisfies FAQContentPackageProps;
