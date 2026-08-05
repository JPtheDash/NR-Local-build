import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { MakeADonation } from "@/components/MakeADonation/MakeADonation";

const BOOK_COVER_SRC = "/featured-hero.png";

const meta = {
  title: "Checkout Page/Make a Donation",
  component: MakeADonation,
  argTypes: {
    onDonate: { table: { disable: true } },
    onSkip: { table: { disable: true } },
  },
  render: (args) => (
    <div className="bg-bg-base-primary min-h-screen">
      <BasicHeader />
      <div className="flex justify-center px-5 py-6 md:py-16">
        <div className="w-full max-w-103">
          <MakeADonation {...args} />
        </div>
      </div>
    </div>
  ),
} satisfies Meta<typeof MakeADonation>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Default state: no amount selected, Donate button disabled. */
export const Default: Story = {
  args: {
    bookCoverSrc: BOOK_COVER_SRC,
    termsOfSaleHref: "#",
    termsOfServiceHref: "#",
    privacyPolicyHref: "#",
  },
};

/** No book cover image provided. */
export const WithoutBookCover: Story = {
  args: {
    termsOfSaleHref: "#",
    termsOfServiceHref: "#",
    privacyPolicyHref: "#",
  },
};
