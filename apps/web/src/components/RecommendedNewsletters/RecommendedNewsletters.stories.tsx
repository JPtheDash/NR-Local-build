import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { RecommendedNewsletters } from "@/components/RecommendedNewsletters/RecommendedNewsletters";
import type { RecommendedNewsletterItem } from "@/components/RecommendedNewsletters/RecommendedNewsletters";

const morningJolt: RecommendedNewsletterItem = {
  id: "morning-jolt",
  title: "The Morning Jolt",
  frequencyLabel: "Daily",
  image: { src: "/newsletters/The_Morning_Jolt.svg" },
};

const capitalMatters: RecommendedNewsletterItem = {
  id: "capital-matters",
  title: "Capital Matters",
  frequencyLabel: "Weekly",
  image: { src: "/newsletters/Capital_Matters.svg" },
};

const theWeek: RecommendedNewsletterItem = {
  id: "the-week",
  title: "The Week",
  frequencyLabel: "Weekly",
  image: { src: "/newsletters/The_Week.svg" },
};

const meta = {
  title: "Checkout Page/Recommended Newsletters",
  component: RecommendedNewsletters,
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    onSubscribe: { table: { disable: true } },
    onSkip: { table: { disable: true } },
  },
  render: (args) => (
    <div className="bg-bg-base-primary min-h-screen">
      <BasicHeader />
      <div className="flex justify-center px-5 py-6 md:py-16">
        <div className="w-full max-w-103">
          <RecommendedNewsletters {...args} />
        </div>
      </div>
    </div>
  ),
} satisfies Meta<typeof RecommendedNewsletters>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Default state: three recommended newsletters, none selected. */
export const Default: Story = {
  args: {
    newsletters: [morningJolt, capitalMatters, theWeek],
  },
};

/** Only a single newsletter recommendation. */
export const SingleNewsletter: Story = {
  args: {
    newsletters: [morningJolt],
  },
};
