import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

const meta = {
  title: "Base Components/Accordion",
  // The Accordion primitive is compound (Root/Item/Trigger/Content), so the
  // full tree is assembled in each story's `render`. `Accordion` (the Root)
  // owns the props the stories exercise: type, collapsible, defaultValue.
  component: Accordion,
  parameters: {
    docs: {
      description: {
        component:
          'Radix-based disclosure list. Use `type="single"` with `collapsible` for FAQ-style behaviour where one panel opens at a time, or `type="multiple"` to allow several open at once.',
      },
    },
  },
  argTypes: {
    type: { table: { disable: true } },
  },
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

const items = [
  {
    value: "accessible",
    question: "Is it accessible?",
    answer:
      "Yes. It follows the WAI-ARIA disclosure pattern and is fully keyboard operable.",
  },
  {
    value: "styled",
    question: "Is it styled to the design system?",
    answer:
      "Yes. Typography, colours, and borders all come from design tokens.",
  },
  {
    value: "animated",
    question: "Does it animate?",
    answer: "Panels fade in and out as they open and close.",
  },
];

const AccordionList = (args: ComponentProps<typeof Accordion>) => (
  <Accordion {...args}>
    {items.map((item) => (
      <AccordionItem key={item.value} value={item.value}>
        <AccordionTrigger>{item.question}</AccordionTrigger>
        <AccordionContent>{item.answer}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
);

export const Default: Story = {
  args: { type: "single", collapsible: true, defaultValue: "accessible" },
  render: (args) => <AccordionList {...args} />,
};

export const Closed: Story = {
  args: { type: "single", collapsible: true },
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value={items[0].value}>
        <AccordionTrigger>{items[0].question}</AccordionTrigger>
        <AccordionContent>{items[0].answer}</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const Open: Story = {
  args: { type: "single", collapsible: true, defaultValue: items[0].value },
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value={items[0].value}>
        <AccordionTrigger>{items[0].question}</AccordionTrigger>
        <AccordionContent>{items[0].answer}</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const Multiple: Story = {
  args: { type: "multiple", defaultValue: ["accessible", "styled"] },
  render: (args) => <AccordionList {...args} />,
};
