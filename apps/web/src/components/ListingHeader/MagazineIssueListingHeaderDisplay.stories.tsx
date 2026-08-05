import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/components/Button/Button";
import { MagazineIssueListingHeaderDisplay } from "@/components/ListingHeader/MagazineIssueListingHeaderDisplay";

import { mockDescription, mockMagazineCover } from "./ListingHeader.mocks";

const meta = {
  title: "Blocks/Listing Header/Magazine Issue",
  component: MagazineIssueListingHeaderDisplay,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Listing header for a single magazine issue. The purchase call to action is a slot with no default, so purchasing stays outside this component; Browse Archive takes its destination as a prop while the archive route is undecided.",
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    cover: { control: false },
    description: { control: "text" },
    archiveHref: { control: "text" },
    browseArchiveLabel: { control: "text" },
    purchaseSlot: { control: false },
    className: { control: "text" },
  },
  args: {
    title: "June 2026",
    cover: mockMagazineCover,
    description: mockDescription,
    archiveHref: "/magazine/archive",
    browseArchiveLabel: "Browse Archive",
  },
} satisfies Meta<typeof MagazineIssueListingHeaderDisplay>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No purchase control: the default, and what ships until purchasing exists. */
export const Default: Story = {};

export const WithPurchaseCallToAction: Story = {
  args: {
    purchaseSlot: (
      <Button size="lg" variant="primary">
        Buy the full issue for $2.99
      </Button>
    ),
  },
};

export const WithoutDescription: Story = {
  args: { description: undefined },
};
