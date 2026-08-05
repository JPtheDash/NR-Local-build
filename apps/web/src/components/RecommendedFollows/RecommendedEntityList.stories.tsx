import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { RecommendedEntityList } from "@/components/RecommendedFollows/RecommendedEntityList";

const meta = {
  title: "Components/RecommendedFollows/RecommendedEntityList",
  component: RecommendedEntityList,
  argTypes: {
    heading: { control: "text" },
  },
  args: {
    heading: "Recommended Authors",
    entities: [
      {
        targetType: "author",
        targetId: "person-1",
        title: "Charles C. W. Cooke",
        subtitle: "Senior Writer",
        image: {
          src: "https://picsum.photos/seed/nr-author-1/96/96",
          alt: "Charles C. W. Cooke",
          width: 96,
          height: 96,
        },
      },
      {
        targetType: "author",
        targetId: "person-2",
        title: "Marilyn A. Berkowitz",
        subtitle: "Staff Writer",
        image: {
          src: "https://picsum.photos/seed/nr-author-2/96/96",
          alt: "Marilyn A. Berkowitz",
          width: 96,
          height: 96,
        },
      },
      {
        targetType: "author",
        targetId: "person-3",
        title: "Jack Crowe",
        subtitle: "News Writer",
      },
    ],
  },
} satisfies Meta<typeof RecommendedEntityList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Authors: Story = {};

export const Tags: Story = {
  args: {
    heading: "Recommended Tags",
    entities: [
      { targetType: "tag", targetId: "iran-war", title: "Iran War" },
      { targetType: "tag", targetId: "economics", title: "Economics" },
      { targetType: "tag", targetId: "technology", title: "Technology" },
    ],
  },
};
