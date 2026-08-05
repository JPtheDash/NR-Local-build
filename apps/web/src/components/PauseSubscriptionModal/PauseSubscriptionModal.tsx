"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { useId, useState } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { Label } from "@/components/Label/Label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog/dialog";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group/radio-group-components";
import { cn } from "@/lib/cn";

export type PauseDurationMonths = 1 | 2 | 3;

const PAUSE_DURATIONS: readonly PauseDurationMonths[] = [1, 2, 3];

function isPauseDurationMonths(value: number): value is PauseDurationMonths {
  return value === 1 || value === 2 || value === 3;
}

type PauseDurationOptionProps = Readonly<{
  count: PauseDurationMonths;
  value: string;
}>;

function PauseDurationOption({ count, value }: PauseDurationOptionProps) {
  const { t } = useT("pause-subscription-modal");
  const id = useId();

  return (
    <div
      className={cn(
        "bg-bg-card-default rounded-base flex w-full items-start px-3 py-2 lg:w-auto",
        "has-data-[state=checked]:border-border-base-secondary has-data-[state=checked]:border",
      )}
    >
      <div className="flex items-center gap-2">
        <RadioGroupItem
          className="focus-visible:outline-none"
          id={id}
          value={value}
        />
        <Label htmlFor={id} size="lg">
          {t("durationLabel", { count })}
        </Label>
      </div>
    </div>
  );
}

export type PauseSubscriptionModalProps = Readonly<{
  children?: ReactNode;
  defaultOpen?: boolean;
  onConfirmPause?: (durationMonths: PauseDurationMonths) => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
}>;

export function PauseSubscriptionModal({
  children,
  defaultOpen = false,
  onConfirmPause,
  onOpenChange,
  open,
}: PauseSubscriptionModalProps) {
  const { t } = useT("pause-subscription-modal");
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [selectedDuration, setSelectedDuration] = useState<string>("1");
  const isControlled = open != null;
  const resolvedOpen = isControlled ? open : internalOpen;
  const hasSelectedDuration = selectedDuration.length > 0;

  function setOpen(next: boolean) {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  }

  function handleConfirmPause() {
    if (!hasSelectedDuration) {
      return;
    }

    const duration = Number(selectedDuration);
    if (!isPauseDurationMonths(duration)) {
      return;
    }

    onConfirmPause?.(duration);
    setOpen(false);
  }

  return (
    <Dialog open={resolvedOpen} onOpenChange={setOpen}>
      {children != null && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent
        className="border-border-base-primary max-w-87.5 gap-8 p-5 py-6 lg:max-w-215 lg:gap-10 lg:p-10"
        closeLabel={t("closeLabel")}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
        }}
      >
        <DialogHeader className="gap-2">
          <DialogPrimitive.Title className="heading-md-regular">
            {t("title")}
          </DialogPrimitive.Title>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <RadioGroup
            aria-label={t("durationGroupLabel")}
            className="flex flex-col gap-4 lg:flex-row lg:gap-4"
            value={selectedDuration}
            onValueChange={setSelectedDuration}
          >
            {PAUSE_DURATIONS.map((duration) => (
              <PauseDurationOption
                key={duration}
                count={duration}
                value={String(duration)}
              />
            ))}
          </RadioGroup>

          <div className="flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:items-center lg:gap-6">
            <Button
              className="order-1 lg:order-2 lg:w-fit"
              disabled={!hasSelectedDuration}
              fullWidth
              size="lg"
              variant="primary"
              onClick={handleConfirmPause}
            >
              {t("confirmPause")}
            </Button>
            <div className="order-2 flex justify-center lg:order-1">
              <DialogClose asChild>
                <Button size="md" variant="tertiary">
                  {t("neverMind")}
                </Button>
              </DialogClose>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

PauseSubscriptionModal.displayName = "PauseSubscriptionModal";
