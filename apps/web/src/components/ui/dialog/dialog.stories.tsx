import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/components/Button/Button";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  VisuallyHiddenDialogTitle,
} from "./dialog";
import { cn } from "@/lib/cn";

const meta = {
  title: "Base Components/Dialog",
  // `DialogContent` is the surface whose props the stories exercise
  // (showCloseButton, closeLabel). The full Dialog/Trigger/Content tree is
  // assembled in each story's `render` because the Dialog primitive is
  // compound — a single `component` argument can't represent it.
  component: DialogContent,
  parameters: {
    docs: {
      description: {
        component:
          "Modal dialog with title, description, footer actions, and optional close button. Requires DialogTitle or VisuallyHiddenDialogTitle so screen readers announce the dialog correctly. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    showCloseButton: { control: "boolean" },
    closeLabel: { control: "text" },
    ref: { table: { disable: true } },
    className: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  args: {
    showCloseButton: true,
    closeLabel: "Close",
  },
} satisfies Meta<typeof DialogContent>;

export default meta;

type Story = StoryObj<typeof meta>;

const sampleBody = (
  <>
    <DialogHeader>
      <DialogTitle>Confirm your subscription</DialogTitle>
      <DialogDescription>
        Your card will be charged the displayed amount, billed annually until
        you cancel.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="secondary" size="sm">
          Cancel
        </Button>
      </DialogClose>
      <Button variant="primary" size="sm">
        Confirm
      </Button>
    </DialogFooter>
  </>
);

/**
 * Open by default so the dialog surface is visible in the docs preview
 * without an extra click. Real usage usually starts closed and lets a
 * trigger drive the open state — see `WithTrigger`.
 */
export const Default: Story = {
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>{sampleBody}</DialogContent>
    </Dialog>
  ),
};

/** Closed-with-trigger — the typical wire-up pattern. */
export const WithTrigger: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="primary" size="sm">
          Open dialog
        </Button>
      </DialogTrigger>
      <DialogContent {...args}>{sampleBody}</DialogContent>
    </Dialog>
  ),
};

/**
 * Matches the SignInDialog pattern: no visible close (X) affordance.
 * Users dismiss via ESC, click-outside, or by completing the modal's task.
 */
export const WithoutCloseButton: Story = {
  args: {
    showCloseButton: false,
  },
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>{sampleBody}</DialogContent>
    </Dialog>
  ),
};

/**
 * Use `VisuallyHiddenDialogTitle` when the modal body supplies its own
 * visible heading (e.g. {@link SignInDialog} wrapping `SignInForm`). The
 * Title is still in the a11y tree, so screen readers announce the dialog
 * correctly — Radix logs a warning if no Title is present.
 */
export const HiddenTitle: Story = {
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>
        <VisuallyHiddenDialogTitle>Account settings</VisuallyHiddenDialogTitle>
        <DialogHeader>
          <h2 className="heading-sm-medium">Account settings</h2>
          <p className="body-sm-regular text-text-base-secondary">
            Update your email, password, and notification preferences from
            inside this dialog.
          </p>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="primary" size="sm">
              Done
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/**
 * Demonstrates how the modal handles taller bodies — the surface stays
 * centred and capped at `max-w-100`; the inner block scrolls when its
 * content exceeds `max-h-80`.
 */
export const LongContent: Story = {
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Terms of service</DialogTitle>
        </DialogHeader>
        <div
          className={cn(
            "max-h-80 space-y-3 overflow-y-auto pr-2",
            "body-sm-regular text-text-base-secondary",
          )}
        >
          {Array.from({ length: 8 }, (_, index) => (
            <p key={`tos-paragraph-${index}`}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat.
            </p>
          ))}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="primary" size="sm">
              I agree
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
