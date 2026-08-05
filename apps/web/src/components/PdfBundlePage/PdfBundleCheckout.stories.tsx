import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PdfBundleCheckout } from "@/components/PdfBundlePage/PdfBundleCheckout";

const meta = {
  title: "PdfBundlePage/PdfBundleCheckout",
  component: PdfBundleCheckout,
  args: {
    articleIds: ["article-1", "article-2", "article-3"],
    recommId: "rec-storybook",
  },
} satisfies Meta<typeof PdfBundleCheckout>;

export default meta;

type Story = StoryObj<typeof meta>;

// Without a mocked billing API the component settles into the
// add-a-payment-method state; interactive states are covered by unit tests.
export const Default: Story = {};
