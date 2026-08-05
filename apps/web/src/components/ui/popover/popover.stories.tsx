import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/components/Button/Button";

import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const meta = {
  title: "Base Components/Popover",
  component: PopoverContent,
  parameters: {
    docs: {
      description: {
        component:
          "Click-triggered floating panel that stays open until dismissed (outside click, Escape, or a trigger inside its content). Use the stories in the sidebar to preview.",
      },
    },
  },
} satisfies Meta<typeof PopoverContent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button>Open popover</Button>
      </PopoverTrigger>
      <PopoverContent className="bg-bg-base-primary border-border-base-secondary rounded-sm border p-4">
        Additional content revealed on click.
      </PopoverContent>
    </Popover>
  ),
};
