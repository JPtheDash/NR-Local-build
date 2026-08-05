import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleListCard } from "@/components/ArticleListCard/ArticleListCard";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";

const meta = {
  title: "Components/ArticleListCard",
  component: ArticleListCard,
  argTypes: {
    articleId: { control: "text" },
    title: { control: "text" },
    href: { control: "text" },
    eyebrow: { control: "text" },
    dek: { control: "text" },
    publishedAt: { control: "text" },
  },
  args: {
    articleId: "article-1",
    title: "Darializa Avila Chevalier Is an Enemy of the American Creed",
    href: "/article/american-creed",
    eyebrow: "NR Plus",
    dek: "The victory declaration does not something to churches because more fables. They are the product of a discontented mind and need to be explicated.",
    authors: [
      {
        _id: "person-1",
        name: "Charles C. W. Cooke",
        href: "/author/charles-c-w-cooke",
      },
    ],
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    image: {
      src: "https://picsum.photos/seed/nr-article/308/308",
      alt: "Article hero image",
      width: 308,
      height: 308,
    },
  },
} satisfies Meta<typeof ArticleListCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutImage: Story = {
  args: { image: undefined },
};

export const WithoutDek: Story = {
  args: { dek: undefined },
};

export const Saved: Story = {
  parameters: {
    followState: { ...EMPTY_FOLLOW_STATE, articles: ["article-1"] },
  },
};

export const WithoutActions: Story = {
  args: { actionsSlot: null },
};

const EXPANDABLE_TEASER =
  "This past weekend, the federal ban on Planned Parenthood funding expired. As of July 5, Planned Parenthood facilities can obtain reimbursements from Medicaid. The Hyde amendment largely prevents federal Medicaid dollars from paying for elective abortions. However, federal funding for other health services indirectly subsidizes the hundreds of thousands of abortions that Planned Parenthood performs annually. This is why pro-lifers are …";

const EXPANDABLE_BODY = `This past weekend, the federal ban on Planned Parenthood funding expired. As of July 5, Planned Parenthood facilities can obtain reimbursements from Medicaid.

The Hyde amendment largely prevents federal Medicaid dollars from paying for elective abortions. However, federal funding for other health services indirectly subsidizes the hundreds of thousands of abortions that Planned Parenthood performs annually. This is why pro-lifers are dismayed that Congress failed to pass legislation that would have continued the funding ban that resulted from the Big Beautiful Bill.

However, all is not lost. It is possible that Congress could still pass a third reconciliation bill that would defund Planned Parenthood for the remainder of the fiscal year. Even if Planned Parenthood retains its eligibility for federal funds, a one-year defund still represents an important achievement for pro-lifers.

First, it was an important political victory. In the 1990s and early 2000s, defunding Planned Parenthood was a niche issue that appealed mainly to motivated pro-life activists. Over the past 20 years, investigations by Live Action and the Center for Medical Progress exposed Planned Parenthood's misconduct to the broader conservative movement.

Second, it was an important policy victory. Planned Parenthood depends on taxpayer dollars — roughly 40 percent of the organization's revenue comes from taxpayers. The Kaiser Family Foundation estimates that 57 Planned Parenthood facilities have closed since January 2025.`;

export const Expandable: Story = {
  args: {
    dek: EXPANDABLE_TEASER,
    expandedDek: EXPANDABLE_BODY,
  },
};

export const Small: Story = {
  args: { size: "sm" },
};

export const SmallExpandable: Story = {
  args: {
    size: "sm",
    dek: EXPANDABLE_TEASER,
    expandedDek: EXPANDABLE_BODY,
  },
};
