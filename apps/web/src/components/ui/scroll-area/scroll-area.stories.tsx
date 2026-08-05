import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ScrollArea } from "@/components/ui/scroll-area/scroll-area";

const meta = {
  title: "Base Components/Scroll Area",
  component: ScrollArea,
} satisfies Meta<typeof ScrollArea>;

export default meta;

type Story = StoryObj<typeof meta>;

const tags = Array.from({ length: 50 }, (_, i) => `v1.0.${i}`);

/** Vertical — set a fixed height on ScrollArea so Radix can detect overflow. */
export const Vertical: Story = {
  render: () => (
    <ScrollArea type="auto" className="h-72 w-48 rounded-md border">
      <div className="p-4">
        <p className="label-md-regular mb-4 font-medium">Tags</p>
        {tags.map((tag) => (
          <div
            key={tag}
            className="body-sm-regular text-text-base-secondary py-1"
          >
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};

/** Horizontal — constrain width so content overflows horizontally. */
export const Horizontal: Story = {
  render: () => (
    <ScrollArea
      type="auto"
      orientation="horizontal"
      className="w-96 rounded-md border"
    >
      <div className="flex w-max gap-4 p-4">
        {tags.slice(0, 20).map((tag) => (
          <div
            key={tag}
            className="body-sm-regular border-border-base-primary w-24 shrink-0 rounded-sm border p-2"
          >
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};
